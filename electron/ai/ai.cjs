// Yapay zekâ asistanı (ana süreç): çoklu sağlayıcı (Anthropic, OpenAI uyumlu, Ollama), akış, agentic araç döngüsü, dikte.
// Güvenlik:
// - API anahtarı yalnız burada (şifreli depodan) okunur; renderer'a hiç geçmez.
// - Araçlar yalnız açık çalışma klasörü içinde çalışır (gerçek yol + sembolik bağ denetimi); gizli dosyalar reddedilir.
// - Yazma/komut araçları kullanıcı onayı ister (yazma için "otomatik onay" ayarı opsiyoneldir; komut her zaman sorar).
// - Özel taban adres yalnız https:// veya yerel (localhost/127.0.0.1) http:// olabilir.
const { ipcMain, dialog } = require('electron');
const commitMsg = require('./ai-commit.cjs');
const aiSearch = require('./ai-search.cjs');
const aiShell = require('./ai-shell.cjs');
const aiPr = require('./ai-pr.cjs');
const { writeCommandFile, listCommandFiles, deleteCommandFile } = require('./command-file.cjs');
const { cleanApproval, cleanReason } = require('./partial-edit.cjs');
const { writeWorkspaceSettings, readWorkspaceSettings } = require('../workspace/workspace-settings.cjs');
const ollamaMgr = require('./ollama-manager.cjs');
const path = require('path');
const fs = require('fs');
const { readSecret } = require('../security/secrets.cjs');
const { SECRET_FILE } = require('../security/secret-files.cjs');
const whisper = require('./whisper.cjs');
const { ensureWhisper, stopWhisper, listWhisperModels, DEFAULT_WHISPER } = whisper;
// Ajan araçları ve yol/komut güvenliği · sağlayıcı bağdaştırıcısı · istem yardımcıları (ayrı modüller, bu dosya IPC ve durumu tutar)
const injection = require('./injection-scan.cjs');
const projMem = require('./project-memory.cjs');
const { TOOLS, FILE_EDIT_TOOLS, killTree, scrubSecrets, resolveInRoot, isSafeCommand, isRiskyPath, clip, runTool } = require('./ai-tools.cjs');
const { PROVIDERS, isLoopback, safeBase, callOpenAI, extractToolCalls, setStall } = require('./ai-provider.cjs');
const {
  loadProjectInstructions, findProjectInstructions, describeProjectInstructions, thinkingOf, cleanInstructions, cleanPersona, INSIGHT_MODEL_RE, parseInsight, isTinyModel,
  EXPLAIN_MAX_CONTEXT, CODE_ASK, buildExplainPrompt, cleanExplain, buildSystem,
} = require('./ai-prompts.cjs');

const MAX_STEPS = 20;
const MAX_AUDIO = 25 * 1024 * 1024;

const board = require('./run-board.cjs').createBoard();
const guard = require('./agent-guard.cjs');
const flow = require('./agent-flow.cjs');
const actionLog = guard.createActionLog((s) => require('./ai-tools.cjs').scrubSecrets(s)); // yalnız bellekte; en çok 20 çalıştırma
let history = null; // isteğe bağlı kalıcı geçmiş (varsayılan kapalı): ilk kullanımda userData/agent-history.json
const getHistory = () => history || (history = require('./run-history.cjs').createHistory({ file: require('path').join(require('electron').app.getPath('userData'), 'agent-history.json') })); // çoklu ajan panosu: durum + dosya çakışması (docs/brain/actions/agent-board.md)
const runs = new Map(); // runId -> { abort: AbortController, pending: Map<id, resolve>, procs: Set<ChildProcess> }

function abortRun(run) {
  run.abort.abort();
  for (const r of run.pending.values()) r(false);
  run.pending.clear();
  for (const c of run.procs) killTree(c);
  run.procs.clear();
}
// Uygulama kapanırken (electron-main.cjs before-quit/will-quit): tüm ajan çalıştırmalarını, komut ağaçlarını, tamamlama isteklerini ve dikte sürecini durdurur.
function killAll() {
  for (const run of runs.values()) abortRun(run);
  for (const a of completions.values()) a.abort();
  stopWhisper();
}

// ---------- Güven, rıza ve izin listesi (kalıcı, yalnız bu bilgisayarda: userData/ai-trust.json) ----------
// Veri: güvenilen klasör yolları, rıza verilen sağlayıcı adresleri, anahtar gönderimine izin verilen özel adresler. Amaç: güvenlik kararlarının hatırlanması.
// Hukuki sebep: kullanıcının açık onayı. Saklama: kullanıcı dosyayı silene dek. Yurt dışı aktarım yok (dosya yerel).
// Depo ve klasör güveni tek modülde (electron/security/trust.cjs): ajan, git, LSP ve hata ayıklayıcı aynı kararı kullanır.
const trust = require('../security/trust.cjs');
const { loadStore, folderKey, addToStore } = trust;
const isTrustedFolder = (root) => trust.isTrusted(root);

// Kullanıcıya görünen onay metinleri (8 dil; istek dilinden seçilir)
const MSG = {
  trustTitle: { tr: 'Bu klasöre güveniyor musun?', en: 'Do you trust this folder?', de: 'Vertraust du diesem Ordner?', ru: 'Вы доверяете этой папке?', ar: 'هل تثق بهذا المجلد؟', es: '¿Confías en esta carpeta?', fr: 'Fais-tu confiance à ce dossier ?', az: 'Bu qovluğa etibar edirsən?' },
  trustBody: {
    tr: 'Güvenilen klasörde ajan, güvenli derleme/test komutlarını (npm run build, pytest vb.) onaysız çalıştırır. Projedeki betikler bilgisayarında kod çalıştırabilir; yalnız kaynağına güvendiğin klasörlere izin ver. Karar bu bilgisayarda saklanır.',
    en: 'In a trusted folder the agent runs safe build/test commands (npm run build, pytest, etc.) without asking. Scripts in the project can run code on your computer; allow only folders whose source you trust. The choice is stored on this computer.',
    de: 'In einem vertrauenswürdigen Ordner führt der Agent sichere Build-/Testbefehle (npm run build, pytest usw.) ohne Rückfrage aus. Skripte im Projekt können Code auf deinem Computer ausführen; erlaube nur Ordner, deren Quelle du vertraust. Die Entscheidung wird auf diesem Computer gespeichert.',
    ru: 'В доверенной папке агент запускает безопасные команды сборки/тестов (npm run build, pytest и др.) без запроса. Скрипты проекта могут выполнять код на вашем компьютере; разрешайте только папки, источнику которых доверяете. Выбор сохраняется на этом компьютере.',
    ar: 'في المجلد الموثوق ينفّذ الوكيل أوامر البناء/الاختبار الآمنة (npm run build وpytest وغيرها) دون سؤال. قد تشغّل سكربتات المشروع شيفرة على جهازك؛ اسمح فقط بالمجلدات التي تثق بمصدرها. يُحفظ القرار على هذا الجهاز.',
    es: 'En una carpeta de confianza el agente ejecuta comandos seguros de compilación/pruebas (npm run build, pytest, etc.) sin preguntar. Los scripts del proyecto pueden ejecutar código en tu equipo; permite solo carpetas cuyo origen conozcas. La decisión se guarda en este equipo.',
    fr: 'Dans un dossier de confiance, l’agent exécute sans demander les commandes sûres de build/test (npm run build, pytest, etc.). Les scripts du projet peuvent exécuter du code sur ton ordinateur ; n’autorise que les dossiers dont tu connais la source. Le choix est conservé sur cet ordinateur.',
    az: 'Etibarlı qovluqda agent təhlükəsiz build/test əmrlərini (npm run build, pytest və s.) soruşmadan icra edir. Layihədəki skriptlər kompüterində kod işlədə bilər; yalnız mənbəyinə etibar etdiyin qovluqlara icazə ver. Seçim bu kompüterdə saxlanır.'
  },
  repeatFail: { tr: 'Aynı işlem {n} kez başarısız oldu; döngüye girmemek için durdum. Ne denendiğini ve olası nedenleri yukarıda görebilirsin; yönlendirirsen devam ederim.', en: 'The same action failed {n} times; I stopped to avoid a loop. You can see what was tried above; tell me how to proceed and I will continue.', de: 'Dieselbe Aktion ist {n}-mal fehlgeschlagen; ich habe angehalten, um eine Schleife zu vermeiden. Sag mir, wie es weitergehen soll.', ru: 'Одно и то же действие не удалось {n} раз; я остановился, чтобы не зациклиться. Подскажите, как продолжить.', ar: 'فشل الإجراء نفسه {n} مرات؛ توقفت لتجنب الحلقة. أخبرني كيف أتابع.', es: 'La misma acción falló {n} veces; me detuve para evitar un bucle. Dime cómo continuar.', fr: 'La même action a échoué {n} fois ; je me suis arrêté pour éviter une boucle. Dis-moi comment continuer.', az: 'Eyni əməliyyat {n} dəfə uğursuz oldu; dövrədən qaçmaq üçün dayandım. Necə davam edəcəyimi söylə.' },
  injNote: { tr: '\n\n⚠ Okunan içerik yapay zekâya yönelik talimat içeriyor olabilir. Bu turdan sonra yazma ve komut işlemleri otomatik onaylanmaz; kartları dikkatle oku.\n\n', en: '\n\n⚠ The content that was read may contain instructions aimed at the AI. From now on in this run, edits and commands are no longer auto-approved; read each card carefully.\n\n', de: '\n\n⚠ Der gelesene Inhalt enthält möglicherweise Anweisungen an die KI. Ab jetzt werden Änderungen und Befehle in diesem Lauf nicht mehr automatisch freigegeben; lies jede Karte sorgfältig.\n\n', ru: '\n\n⚠ Прочитанный контент может содержать инструкции для ИИ. Далее в этом запуске правки и команды не одобряются автоматически; внимательно читайте каждую карточку.\n\n', ar: '\n\n⚠ قد يحتوي المحتوى المقروء على تعليمات موجّهة للذكاء الاصطناعي. من الآن لن تُعتمد التعديلات والأوامر تلقائيًا في هذه الجولة؛ اقرأ كل بطاقة بعناية.\n\n', es: '\n\n⚠ El contenido leído puede incluir instrucciones dirigidas a la IA. A partir de ahora en esta ejecución, las ediciones y comandos no se aprueban automáticamente; lee cada tarjeta con atención.\n\n', fr: '\n\n⚠ Le contenu lu peut contenir des instructions destinées à l’IA. Désormais, dans cette exécution, les modifications et commandes ne sont plus approuvées automatiquement ; lis chaque carte attentivement.\n\n', az: '\n\n⚠ Oxunan məzmun süni intellektə yönəlmiş göstərişlər ola bilər. Bundan sonra bu icrada redaktələr və əmrlər avtomatik təsdiqlənmir; hər kartı diqqətlə oxu.\n\n' },
  repeatWarn: { tr: '\n[Uyarı: bu işlem aynı girdiyle tekrar başarısız oldu. Bir kez daha aynısını deneme; farklı bir yol seç ya da kullanıcıya sor.]', en: '\n[Warning: this action failed again with the same input. Do not retry it unchanged; take a different approach or ask the user.]', de: '\n[Warnung: Diese Aktion ist mit derselben Eingabe erneut fehlgeschlagen. Nicht unverändert wiederholen; anderen Weg wählen oder nachfragen.]', ru: '\n[Предупреждение: действие снова не удалось с теми же входными данными. Не повторяйте без изменений; выберите другой путь или спросите пользователя.]', ar: '\n[تحذير: فشل الإجراء مجددًا بالمدخلات نفسها. لا تكرره دون تغيير؛ اختر نهجًا آخر أو اسأل المستخدم.]', es: '\n[Aviso: la acción falló de nuevo con la misma entrada. No la repitas igual; elige otro enfoque o pregunta al usuario.]', fr: '\n[Avertissement : l’action a encore échoué avec la même entrée. Ne la répète pas telle quelle ; change d’approche ou demande à l’utilisateur.]', az: '\n[Xəbərdarlıq: əməliyyat eyni girişlə yenə uğursuz oldu. Eynisini təkrarlama; başqa yol seç və ya istifadəçidən soruş.]' },
  stepAsk: { tr: 'Tek adım kipi: sonraki adıma geçilsin mi?', en: 'Step mode: continue to the next step?', de: 'Einzelschritt-Modus: zum nächsten Schritt?', ru: 'Пошаговый режим: перейти к следующему шагу?', ar: 'وضع الخطوة الواحدة: المتابعة إلى الخطوة التالية؟', es: 'Modo paso a paso: ¿continuar con el siguiente paso?', fr: 'Mode pas à pas : passer à l’étape suivante ?', az: 'Addım-addım rejim: növbəti addıma keçilsin?' },
  stepStopped: { tr: '\n\n_(Tek adım kipinde durdurdun.)_', en: '\n\n_(You stopped it in step mode.)_', de: '\n\n_(Im Einzelschritt-Modus angehalten.)_', ru: '\n\n_(Остановлено в пошаговом режиме.)_', ar: '\n\n_(أوقفتَه في وضع الخطوة الواحدة.)_', es: '\n\n_(Lo detuviste en modo paso a paso.)_', fr: '\n\n_(Arrêté en mode pas à pas.)_', az: '\n\n_(Addım-addım rejimdə dayandırdın.)_' },
  verifyPass: { tr: '\n\n✓ Doğrulama geçti: {cmds}', en: '\n\n✓ Verification passed: {cmds}', de: '\n\n✓ Prüfung bestanden: {cmds}', ru: '\n\n✓ Проверка пройдена: {cmds}', ar: '\n\n✓ نجح التحقق: {cmds}', es: '\n\n✓ Verificación superada: {cmds}', fr: '\n\n✓ Vérification réussie : {cmds}', az: '\n\n✓ Yoxlama keçdi: {cmds}' },
  verifyFail: { tr: '\n\n_Doğrulama başarısız ({cmds}); düzeltiliyor…_', en: '\n\n_Verification failed ({cmds}); fixing…_', de: '\n\n_Prüfung fehlgeschlagen ({cmds}); wird behoben…_', ru: '\n\n_Проверка не пройдена ({cmds}); исправляю…_', ar: '\n\n_فشل التحقق ({cmds})؛ جارٍ الإصلاح…_', es: '\n\n_Verificación fallida ({cmds}); corrigiendo…_', fr: '\n\n_Vérification échouée ({cmds}) ; correction…_', az: '\n\n_Yoxlama uğursuz oldu ({cmds}); düzəldilir…_' },
  verifyUnfixed: { tr: '\n\n⚠ Doğrulama hâlâ başarısız ({cmds}). Değişiklikler doğrulanamadı; lütfen kendin kontrol et.', en: '\n\n⚠ Verification still failing ({cmds}). The changes could not be verified; please check them yourself.', de: '\n\n⚠ Prüfung schlägt weiter fehl ({cmds}). Änderungen nicht verifiziert; bitte selbst prüfen.', ru: '\n\n⚠ Проверка всё ещё не проходит ({cmds}). Изменения не подтверждены; проверьте сами.', ar: '\n\n⚠ لا يزال التحقق يفشل ({cmds}). تعذّر التحقق من التغييرات؛ يرجى فحصها بنفسك.', es: '\n\n⚠ La verificación sigue fallando ({cmds}). No se pudieron verificar los cambios; revísalos tú.', fr: '\n\n⚠ La vérification échoue toujours ({cmds}). Changements non vérifiés ; vérifie-les toi-même.', az: '\n\n⚠ Yoxlama hələ də uğursuzdur ({cmds}). Dəyişikliklər təsdiqlənmədi; özün yoxla.' },
  rootLocked: { tr: 'Bu klasörde şu anda başka bir ajan ({agent}) dosya yazıyor; sıra beklendi ama kilit açılmadı, yazma yapılmadı. O ajan bitince yeniden dene.', en: 'Another agent ({agent}) is writing files in this folder right now; waited for its turn but the lock was not released, nothing was written. Retry when that agent finishes.', de: 'Ein anderer Agent ({agent}) schreibt gerade Dateien in diesem Ordner; die Wartezeit ist abgelaufen, es wurde nichts geschrieben. Versuche es erneut, wenn er fertig ist.', ru: 'В этой папке сейчас пишет файлы другой агент ({agent}); очередь ждали, но блокировка не снялась, запись не выполнена. Повторите, когда он закончит.', ar: 'وكيل آخر ({agent}) يكتب ملفات في هذا المجلد الآن؛ انتظرنا دورنا لكن القفل لم يُحرَّر ولم يُكتب شيء. أعد المحاولة عند انتهائه.', es: 'Otro agente ({agent}) está escribiendo archivos en esta carpeta; se esperó el turno pero el bloqueo no se liberó y no se escribió nada. Reintenta cuando termine.', fr: 'Un autre agent ({agent}) écrit des fichiers dans ce dossier ; l’attente a expiré sans libération du verrou, rien n’a été écrit. Réessayez quand il aura fini.', az: 'Bu qovluqda hazırda başqa agent ({agent}) fayl yazır; növbə gözlənildi, kilid açılmadı, heç nə yazılmadı. O bitəndə yenidən cəhd et.' },
  rootWait: { tr: '\n\n_Başka bir ajan ({agent}) bu klasöre yazıyor; sırası bekleniyor…_', en: '\n\n_Another agent ({agent}) is writing to this folder; waiting for its turn…_', de: '\n\n_Ein anderer Agent ({agent}) schreibt in diesen Ordner; warte, bis er fertig ist…_', ru: '\n\n_Другой агент ({agent}) пишет в эту папку; ждём очереди…_', ar: '\n\n_وكيل آخر ({agent}) يكتب في هذا المجلد؛ بانتظار دوره…_', es: '\n\n_Otro agente ({agent}) está escribiendo en esta carpeta; esperando turno…_', fr: '\n\n_Un autre agent ({agent}) écrit dans ce dossier ; en attente de son tour…_', az: '\n\n_Başqa agent ({agent}) bu qovluğa yazır; növbə gözlənilir…_' },
  notifDone: { tr: 'Ajan görevi bitti', en: 'Agent task finished', de: 'Agentenaufgabe abgeschlossen', ru: 'Задача агента завершена', ar: 'انتهت مهمة الوكيل', es: 'Tarea del agente terminada', fr: 'Tâche de l’agent terminée', az: 'Agent tapşırığı bitdi' },
  notifError: { tr: 'Ajan görevi hatayla bitti', en: 'Agent task ended with an error', de: 'Agentenaufgabe mit Fehler beendet', ru: 'Задача агента завершилась ошибкой', ar: 'انتهت مهمة الوكيل بخطأ', es: 'La tarea del agente terminó con un error', fr: 'La tâche de l’agent s’est terminée par une erreur', az: 'Agent tapşırığı xətayla bitdi' },
  notifBody: { tr: '{files} dosya değişti, {cmds} komut, {sec} sn', en: '{files} files changed, {cmds} commands, {sec} s', de: '{files} Dateien geändert, {cmds} Befehle, {sec} s', ru: 'Изменено файлов: {files}, команд: {cmds}, {sec} с', ar: 'تغيّرت {files} ملفات، {cmds} أوامر، {sec} ث', es: '{files} archivos cambiados, {cmds} comandos, {sec} s', fr: '{files} fichiers modifiés, {cmds} commandes, {sec} s', az: '{files} fayl dəyişdi, {cmds} əmr, {sec} san' },
  wtFailed: { tr: 'Ayrı çalışma ağacı oluşturulamadı ({why}). Klasör güvenilir bir git deposunun kökü ve en az bir commit içermeli; ayarı kapatıp tekrar dene.', en: 'Could not create the separate worktree ({why}). The folder must be the root of a trusted git repository with at least one commit; turn the setting off and retry.', de: 'Der separate Arbeitsbaum konnte nicht erstellt werden ({why}). Der Ordner muss die Wurzel eines vertrauenswürdigen Git-Repos mit mindestens einem Commit sein; Einstellung ausschalten und erneut versuchen.', ru: 'Не удалось создать отдельное рабочее дерево ({why}). Папка должна быть корнем доверенного git-репозитория хотя бы с одним коммитом; отключите настройку и повторите.', ar: 'تعذّر إنشاء شجرة عمل منفصلة ({why}). يجب أن يكون المجلد جذر مستودع git موثوق به وفيه التزام واحد على الأقل؛ عطّل الإعداد وأعد المحاولة.', es: 'No se pudo crear el árbol de trabajo separado ({why}). La carpeta debe ser la raíz de un repositorio git de confianza con al menos un commit; desactiva el ajuste y reinténtalo.', fr: 'Impossible de créer l’arbre de travail séparé ({why}). Le dossier doit être la racine d’un dépôt git de confiance avec au moins un commit ; désactivez l’option et réessayez.', az: 'Ayrıca iş ağacı yaradıla bilmədi ({why}). Qovluq etibarlı git deposunun kökü olmalı və ən azı bir commit olmalıdır; ayarı söndürüb yenidən cəhd et.' },
  delegatePlan: { tr: 'Ajan işi {n} alt göreve böldü (en çok {k} eşzamanlı çalışır). Plan onaylansın mı?', en: 'The agent split the work into {n} subtasks (up to {k} run at once). Approve the plan?', de: 'Der Agent hat die Arbeit in {n} Teilaufgaben aufgeteilt (bis zu {k} gleichzeitig). Plan genehmigen?', ru: 'Агент разбил работу на подзадачи: {n} (одновременно до {k}). Утвердить план?', ar: 'قسّم الوكيل العمل إلى {n} مهام فرعية (حتى {k} في آن واحد). الموافقة على الخطة؟', es: 'El agente dividió el trabajo en {n} subtareas (hasta {k} a la vez). ¿Aprobar el plan?', fr: 'L’agent a découpé le travail en {n} sous-tâches (jusqu’à {k} en parallèle). Approuver le plan ?', az: 'Agent işi {n} alt tapşırığa böldü (eyni anda ən çox {k}). Plan təsdiqlənsin?' },
  fileLocked: { tr: 'Bu dosya şu anda başka bir ajan ({agent}) tarafından değiştiriliyor; yazma reddedildi. O ajan bitince yeniden dene ya da başka bir dosyayla devam et.', en: 'This file is currently being changed by another agent ({agent}); the write was refused. Retry when that agent finishes, or continue with another file.', de: 'Diese Datei wird gerade von einem anderen Agenten ({agent}) geändert; das Schreiben wurde abgelehnt. Versuche es erneut, wenn er fertig ist, oder arbeite an einer anderen Datei weiter.', ru: 'Этот файл сейчас изменяет другой агент ({agent}); запись отклонена. Повторите, когда он завершит работу, или продолжайте с другим файлом.', ar: 'يقوم وكيل آخر ({agent}) بتعديل هذا الملف حاليًا؛ رُفضت الكتابة. أعد المحاولة بعد انتهائه أو تابع بملف آخر.', es: 'Otro agente ({agent}) está modificando este archivo; se rechazó la escritura. Reintenta cuando termine o continúa con otro archivo.', fr: 'Un autre agent ({agent}) modifie ce fichier ; l\'écriture est refusée. Réessaie quand il aura fini ou continue avec un autre fichier.', az: 'Bu faylı hazırda başqa agent ({agent}) dəyişir; yazma rədd edildi. O bitəndə yenidən cəhd et və ya başqa faylla davam et.' },
  consentTitle: { tr: 'Veriler {host} adresine gönderilecek', en: 'Data will be sent to {host}', de: 'Daten werden an {host} gesendet', ru: 'Данные будут отправлены на {host}', ar: 'ستُرسل البيانات إلى {host}', es: 'Los datos se enviarán a {host}', fr: 'Les données seront envoyées à {host}', az: 'Məlumatlar {host} ünvanına göndəriləcək' },
  consentBody: {
    tr: 'Mesajların, eklediğin kod/dosya bağlamı ve görseller yanıt üretmek için bu harici sağlayıcıya (yurt dışında olabilir) gönderilir. Anahtar ve gizli dosya kalıpları göndermeden önce temizlenir. Reddedersen hiçbir şey gönderilmez. Onay bu bilgisayarda saklanır.',
    en: 'Your messages, attached code/file context and images are sent to this external provider (possibly abroad) to generate replies. Key and secret-file patterns are removed before sending. If you decline, nothing is sent. Your consent is stored on this computer.',
    de: 'Deine Nachrichten, angehängter Code-/Dateikontext und Bilder werden zur Antworterzeugung an diesen externen Anbieter gesendet (ggf. im Ausland). Schlüssel- und Geheimdatei-Muster werden vorher entfernt. Bei Ablehnung wird nichts gesendet. Deine Zustimmung wird auf diesem Computer gespeichert.',
    ru: 'Ваши сообщения, приложенный контекст кода/файлов и изображения отправляются этому внешнему провайдеру (возможно, за рубеж) для генерации ответов. Ключи и секретные файлы удаляются перед отправкой. При отказе ничего не отправляется. Согласие хранится на этом компьютере.',
    ar: 'تُرسل رسائلك وسياق الشيفرة/الملفات المرفق والصور إلى هذا المزوّد الخارجي (وقد يكون خارج البلد) لتوليد الردود. تُزال أنماط المفاتيح والملفات السرية قبل الإرسال. عند الرفض لا يُرسل شيء. تُحفظ موافقتك على هذا الجهاز.',
    es: 'Tus mensajes, el contexto de código/archivos adjunto y las imágenes se envían a este proveedor externo (posiblemente en el extranjero) para generar respuestas. Los patrones de claves y archivos secretos se eliminan antes del envío. Si rechazas, no se envía nada. Tu consentimiento se guarda en este equipo.',
    fr: 'Tes messages, le contexte de code/fichiers joint et les images sont envoyés à ce fournisseur externe (possiblement à l’étranger) pour générer les réponses. Les clés et fichiers secrets sont retirés avant l’envoi. Si tu refuses, rien n’est envoyé. Ton consentement est conservé sur cet ordinateur.',
    az: 'Mesajların, əlavə etdiyin kod/fayl konteksti və şəkillər cavab yaratmaq üçün bu xarici provayderə (xaricdə ola bilər) göndərilir. Açar və gizli fayl nümunələri göndərilmədən əvvəl təmizlənir. İmtina etsən heç nə göndərilmir. Razılıq bu kompüterdə saxlanır.'
  },
  baseNote: {
    tr: 'Özel adres: API anahtarın da bu adrese gönderilecek. Yalnız güvendiğin bir hizmetse izin ver.',
    en: 'Custom address: your API key will also be sent to it. Allow only a service you trust.',
    de: 'Eigene Adresse: Dein API-Schlüssel wird ebenfalls dorthin gesendet. Erlaube nur einen Dienst, dem du vertraust.',
    ru: 'Свой адрес: ваш API-ключ тоже будет отправлен на него. Разрешайте только сервис, которому доверяете.',
    ar: 'عنوان مخصص: سيُرسل مفتاح API الخاص بك إليه أيضًا. اسمح فقط بخدمة تثق بها.',
    es: 'Dirección personalizada: tu clave de API también se enviará allí. Permite solo un servicio de confianza.',
    fr: 'Adresse personnalisée : ta clé d’API y sera aussi envoyée. N’autorise qu’un service de confiance.',
    az: 'Xüsusi ünvan: API açarın da bura göndəriləcək. Yalnız etibar etdiyin xidmətə icazə ver.'
  },
  denied: { tr: 'Gönderim onaylanmadı.', en: 'Sending was not approved.', de: 'Senden wurde nicht genehmigt.', ru: 'Отправка не одобрена.', ar: 'لم تتم الموافقة على الإرسال.', es: 'El envío no fue aprobado.', fr: 'L’envoi n’a pas été approuvé.', az: 'Göndərmə təsdiqlənmədi.' }
};
const tx = (key, lang) => MSG[key][lang] || MSG[key].en;
/** Alt görev devri (G27): ana ajan işi ≤4 bağımsız alt göreve böler; her biri ayrı ajan oturumunda (mümkünse ayrı worktree) koşar. Alt ajan bu aracı görmez (derinlik 1). */
const DELEGATE_TOOL = { name: 'delegate_tasks', description: 'Büyük işi en çok 4 BAĞIMSIZ alt göreve böler (aynı dosyaya dokunmasınlar); her biri ayrı ajan oturumunda koşar. Kullanıcı planı onaylar. Dönüşte her alt görevin kısa özeti gelir; değişiklikler ayrı çalışma ağacındaysa kullanıcı birleştirir. Küçük işler için kullanma.', input_schema: { type: 'object', properties: { tasks: { type: 'array', minItems: 1, maxItems: 4, items: { type: 'object', properties: { title: { type: 'string', description: 'Kısa başlık (≤50)' }, instruction: { type: 'string', description: 'Alt ajana verilecek, kendi başına anlaşılır tam talimat' } }, required: ['title', 'instruction'] } } }, required: ['tasks'] } };
DELEGATE_TOOL.input_schema.properties.context = { type: 'string', description: 'İsteğe bağlı: alt ajanların bilmesi gereken ortak arka plan (≤1500 karakter; kararlar, kısıtlar, dosya adları). Alt ajanlar sohbetin geri kalanını GÖRMEZ.' };





async function generateInsight({ user, answer, lang, model }) {
  const base = safeBase('ollama').replace(/\/v1$/, '');
  if (!isLoopback(base)) return { success: false, error: 'not-local' };
  const m = INSIGHT_MODEL_RE.test(String(model || '')) ? String(model) : COMPLETION_MODEL;
  const u = scrubSecrets(String(user || '').slice(0, 600));
  const a = scrubSecrets(String(answer || '').slice(0, 1200));
  if (!u.trim() || !a.trim()) return { success: false, error: 'empty' };
  const langName = { tr: 'Türkçe', en: 'English', de: 'Deutsch', ru: 'русский', ar: 'العربية', es: 'español', fr: 'français', az: 'azərbaycanca' }[lang] || 'Türkçe';
  // Çok küçük modeller (≤1.5B) biçim örneğindeki yer tutucu metni aynen geri yazar ("en çok 6 sözcüklük başlık" gibi) ve sohbet isteğinin
  // önünü tıkar: bunlarda ek istek atılmaz, kural tabanlı başlık yeterlidir.
  if (isTinyModel(m)) return { success: false, error: 'tiny-model' };
  // Örnekte gerçek bir içerik kullanılır (yer tutucu değil); çıktı yine de örnekle/yönergeyle aynıysa atılır (parseInsight süzgeci)
  const sys = `Bir kod asistanı sohbetini özetlersin. Yalnız JSON döndür. Dil: ${langName}. Örnek biçim: {"title":"React durum yönetimi","followups":["Context ne zaman gerekir","Redux ile farkı ne"]}. Başlık en çok 6 sözcük, tırnak ve nokta yok. Devam soruları 3-9 sözcük, somut, kullanıcının ağzından yazılmış ve bu sohbetin konusuna özgü.`;
  // Yeni sohbet isteği gelince bu çağrı iptal edilir (aynı model tek kuyrukta; başlık üretimi yanıtı geciktirmesin)
  insightAbort?.abort();
  const ac = new AbortController();
  insightAbort = ac;
  try {
    const res = await fetch(base + '/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.any([ac.signal, AbortSignal.timeout(25000)]),
      // num_ctx/keep_alive sohbet ve tamamlama ile aynı: farklı değer Ollama'nın modeli yeniden yüklemesine (uzun bekleme) yol açar
      body: JSON.stringify({ model: m, stream: false, format: 'json', keep_alive: COMPLETION_KEEP_ALIVE, options: { temperature: 0.3, num_predict: 180, num_ctx: COMPLETION_NUM_CTX }, messages: [{ role: 'system', content: sys }, { role: 'user', content: `Kullanıcı: ${u}\n\nAsistan: ${a}` }] })
    });
    if (!res.ok) return { success: false, error: 'ollama-error' };
    const json = await res.json();
    const out = parseInsight(json && json.message && json.message.content);
    return out ? { success: true, ...out } : { success: false, error: 'empty' };
  } catch {
    return { success: false, error: 'failed' };
  } finally {
    if (insightAbort === ac) insightAbort = null;
  }
}
let insightAbort = null;


// Satır içi tamamlama motoru ayrı modülde (completion.cjs); yerel taban adres denetimleri buradan verilir.
const modelInfo = require('./model-info.cjs');
const { COMPLETION_MODEL, completions, COMPLETION_KEEP_ALIVE, COMPLETION_NUM_CTX, pickModel, ensureCompletionModel, warmCompletion, completeCode } = require('./completion.cjs').create({ safeBase, isLoopback });

// ---------- IPC ----------
function register({ getWindow, getRoot, runGit, github, isValidPath, getMcp, localHistory }) {
  // Eklenti ajan araçları (G61): kayıt renderer'dan gelir (biçim burada doğrulanır); çağrı her seferinde onay ister
  const extTools = require('./ext-agent-tools.cjs').create({ getWindow });
  const containers = require('./agent-container.cjs').createContainerManager();
  try { require('electron').app.on('will-quit', () => containers.stopSync()); } catch { /* test ortamı */ }
  const awt = runGit ? require('./agent-worktree.cjs').createManager({ runGit, dataDir: require('path').join(require('electron').app.getPath('userData'), 'agent-wt') }) : null;
  if (awt) setTimeout(() => { awt.sweep().catch(() => {}); }, 30000); // yarım kalan ağaçlar (G26)
  const checkpoints = require('./checkpoints.cjs');
  const cmdEffects = require('./cmd-effects.cjs');
  try { const ud = require('electron').app.getPath('userData'); if (typeof ud === 'string' && ud) checkpoints.configure({ dir: require('path').join(ud, 'checkpoints'), getRoot }); } catch { /* bellek kipi */ } // 7 gün yerel kalıcılık (G2)
  const send = (channel, payload) => {
    const w = getWindow();
    if (w && !w.isDestroyed()) w.webContents.send(channel, payload);
  };

  // Arka plan görevi bitince masaüstü bildirimi (G4): yalnız pencere odakta değilse ya da görev ≥20 sn sürdüyse; iptalde yok. Gövde yalnız sayılar + etiket (istem/çıktı yok)
  const notifyFinished = (fin, lang) => {
    try {
      if (fin.status !== 'done' && fin.status !== 'error') return;
      const { Notification } = require('electron');
      const win = getWindow();
      const ms = (fin.endedAt || Date.now()) - fin.startedAt;
      if (!Notification.isSupported() || (win && !win.isDestroyed() && win.isFocused() && ms < 20000)) return;
      const n = new Notification({ title: tx(fin.status === 'done' ? 'notifDone' : 'notifError', lang), body: `${fin.label ? fin.label + ' · ' : ''}${tx('notifBody', lang).replace('{files}', String(fin.files.length)).replace('{cmds}', String(fin.commands || 0)).replace('{sec}', String(Math.round(ms / 1000)))}`, silent: false });
      n.on('click', () => { const w = getWindow(); if (w && !w.isDestroyed()) { if (w.isMinimized()) w.restore(); w.show(); w.focus(); } });
      n.show();
    } catch { /* bildirim desteklenmiyor */ }
  };
  const handleRun = async (_e, req, sub) => {
    const runId = String(req && req.runId || '');
    if (!runId || runs.has(runId)) return { success: false, error: 'invalid-run' };
    const provider = 'ollama'; // tek sağlayıcı; renderer'dan gelen değer yok sayılır
    const emit = (ev) => { if (sub) { if (sub.onEvent) sub.onEvent(ev); return; } send('ai:event', { runId, ...ev }); }; // alt görev olayları sohbete gitmez, ana ajana özet olarak döner
    const run = { abort: new AbortController(), pending: new Map(), procs: new Set(), memSeen: new Set() };
    runs.set(runId, run);
    // Paralel ajan oturumu (G26): ajan ana ağaca dokunmadan kendi git worktree'sinde çalışır (yalnız ajan kipi, yerel git deposu kökü, güvenilir klasör)
    let wtEntry = null;
    const origRoot = getRoot();
    if (req.worktree === true && req.mode === 'agent' && awt && origRoot) {
      const made = await awt.create({ root: origRoot, id: runId, labelText: req.label });
      if (!made.ok) { runs.delete(runId); if (!sub) send('ai:event', { runId, type: 'error', error: tx('wtFailed', typeof req.lang === 'string' ? req.lang : 'tr').replace('{why}', made.error) }); return { success: false, error: 'worktree' }; }
      wtEntry = made.entry;
    }
    const runRoot = wtEntry ? wtEntry.dir : origRoot;
    if (req.mode === 'agent') { board.start(runId, { label: req.label, root: runRoot }); send('ai:runs', board.snapshot()); }
    insightAbort?.abort(); // arka plandaki başlık üretimi yeni yanıtın önünü tıkamasın
    const approveOwn = (info) => new Promise((resolve) => {
      const id = Math.random().toString(36).slice(2, 10);
      run.pending.set(id, (v) => { board.setStatus(runId, 'running'); send('ai:runs', board.snapshot()); resolve(v); });
      board.setStatus(runId, 'approval'); send('ai:runs', board.snapshot());
      emit({ type: 'approval', id, ...info, ...(run.tainted ? { tainted: true } : {}) });
    });
    // Alt görevin onay istekleri ana oturumun onay kartına gider (kullanıcı tek yerden görür)
    const approve = sub ? (info) => sub.approve({ ...info, summary: '↳ ' + String(req.label || '').slice(0, 50) + ' · ' + String(info && info.summary || '') }) : approveOwn;
    const uiLang = typeof req.lang === 'string' ? req.lang : 'tr';
    try {
      const def = PROVIDERS[provider];
      if (!def) throw new Error('Bilinmeyen sağlayıcı.');
      const key = def.secret ? (await readSecret(def.secret)) : '';
      if (def.secret && !key) throw new Error('auth:nokey');
      const cfg = { base: safeBase(provider), // adres sabit (yerel Ollama); renderer adres belirleyemez
 key, model: String(req.model || '').slice(0, 120), maxTokens: Math.min(Math.max(Number(req.maxTokens) || 4096, 256), 32000), temperature: thinkingOf(req.thinking).temp[req.mode === 'agent' ? 'agent' : 'ask'] }; // düşük sıcaklık: kod ve Türkçe dilbilgisinde daha tutarlı
      if (!cfg.model) throw new Error('Model adı boş.');
      const root = runRoot;
      const agent = req.mode === 'agent' && !!root;
      let system = buildSystem({ root, lang: req.lang, agent, project: (agent || req.useProject ? loadProjectInstructions(root) : '') + projMem.loadUserMemory(), extra: cleanPersona(req.persona) + cleanInstructions(req.instructions), thinking: req.thinking, autonomy: req.autonomy });
      if (agent && req.noNet === true) system += '\n\nAğ yok kipi açık: komutların ortamında ağ kısıtlı (proxy/çevrimdışı bayrakları). İndirme/ağ gerektiren komutlar başarısız olabilir; bunları denemek yerine yerel çözüm seç ya da kullanıcıya söyle.';

      // Harici sağlayıcı: ilk kullanımda açık rıza (+ özel adreste anahtar gönderimi onayı); sonra bağlam metni gizli kalıplardan temizlenir
      const remote = !isLoopback(cfg.base);
      if (remote) {
        const st = loadStore();
        const origin = new URL(cfg.base).origin;
        const custom = origin !== new URL(def.base).origin && !!def.secret;
        if (!st.consent.includes(origin) || (custom && !st.bases.includes(origin))) {
          const ok = await approve({ tool: 'consent', summary: tx('consentTitle', uiLang).replace('{host}', new URL(cfg.base).host), preview: tx('consentBody', uiLang) + (custom ? '\n\n' + tx('baseNote', uiLang) : '') });
          if (!ok) throw new Error(tx('denied', uiLang));
          addToStore('consent', origin);
          if (custom) addToStore('bases', origin);
        }
        system = scrubSecrets(system);
      }
      const clean = remote ? scrubSecrets : (x) => x;

      // Geçmiş + yeni kullanıcı iletisi (görseller yalnız son iletide)
      const messages = (Array.isArray(req.messages) ? req.messages : []).slice(-40).map((m, i, arr) => {
        const imgs = i === arr.length - 1 && m.role === 'user' && Array.isArray(m.images) ? m.images.slice(0, 4) : [];
        const text = clean(String(m.text || '').slice(0, 200000));
        if (!imgs.length) return { role: m.role === 'assistant' ? 'assistant' : 'user', content: text };
        return {
          role: 'user',
          content: [
            ...imgs.filter((im) => /^image\/(png|jpeg|gif|webp)$/.test(im.mediaType) && typeof im.data === 'string' && im.data.length < 8 * 1024 * 1024)
              .map((im) => ({ type: 'image', source: { type: 'base64', media_type: im.mediaType, data: im.data } })),
            { type: 'text', text }
          ]
        };
      });

      const ctx = {
        root,
        autoApproveEdits: !!req.autoApproveEdits,
        noNetStrict: req.noNetStrict === true, // katı ağ yok (G14): ağsız kapsayıcı yoksa komut çalışmaz
        noNet: req.noNet === true, // ağ yok kipi (G14): kısmi ortam kısıtları + ağ komutları her seferinde onaylı
        cache: flow.createToolCache((p) => fs.statSync(p)),
        profile: guard.normalizeProfile(req.profile),
        autoSafeCommands: !!req.autoSafeCommands && !(req.profile && req.profile.mode === 'folder'),
        riskyTouched: false,
        allowCommands: req.allowCommands !== false,
        changed: new Set(),
        // Ajan yazmadan önce eski içerik yerel geçmişe 'agent' kaynağıyla alınır (G68); hata kaydı engellemez
        snap: (file) => { checkpoints.record(runId, root, run.cpN, file); return localHistory ? localHistory.snapshot(file, undefined, 'agent').catch(() => false) : Promise.resolve(false); }, // + kontrol noktası (G2)
        procs: run.procs,
        cmdFx: { begin: (r) => cmdEffects.begin(r), finish: async (st) => { const res = await cmdEffects.end(st, (abs, before, skipped) => checkpoints.recordBefore(runId, root, run.cpN, abs, before, skipped)); checkpoints.seal(runId, run.cpN); return cmdEffects.note(res); } }, // run_command dosya etkileri → kontrol noktası
        trusted: isTrustedFolder(origRoot || root),
        requestTrust() {
          if (!this._trustP) {
            this._trustP = approve({ tool: 'trust', summary: tx('trustTitle', uiLang) + ' ' + path.basename(root || ''), preview: tx('trustBody', uiLang) }).then((ok) => {
              if (ok) { trust.trustFolder(root); this.trusted = true; }
              return ok;
            });
          }
          return this._trustP;
        },
        approve
      };
      const call = callOpenAI;
      const total = { in: 0, out: 0 };
      const runT0 = Date.now();
      const maxSteps = Math.min(40, Math.max(5, Math.round(Number(req.maxSteps)) || MAX_STEPS));

      // MCP araçları: hazır sunucuların araçları ajana eklenir (adı mcp__sunucu__araç); çağrı onay kurallarına tabidir
      const mcpTools = agent && getMcp && getMcp() ? getMcp().toolDefs().map(({ name, description, input_schema }) => ({ name, description, input_schema })) : [];
      ctx.mcp = getMcp ? getMcp() : null;
      ctx.extTools = extTools;
      ctx.signal = run.abort.signal;
      ctx.debugInspect = agent ? (o) => (/\.py$/i.test(String(o && o.file)) ? require('../dev/py-inspect.cjs').inspect(o) : require('../dev/debug.cjs').agentInspect(o)) : null; // salt okunur ajan hata ayıklaması (G50)
      ctx.container = agent && containers && !wtEntry ? await containers.forRoot(root) : null; // yalnız ana klasörde (worktree'de kapsayıcı bağlı değil)
      const delegateOn = agent && !sub && Math.round(Number(req.delegateMax)) >= 1 && ctx.profile.mode === 'full';
      const subIds = new Set();
      if (delegateOn) run.abort.signal.addEventListener('abort', () => { for (const id of subIds) { const r = runs.get(id); if (r) r.abort.abort(); } }, { once: true });
      const delegate = async (input) => {
        const list = Array.isArray(input && input.tasks) ? input.tasks.slice(0, 4).map((t) => ({ title: String(t && t.title || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 50), instruction: String(t && t.instruction || '').slice(0, 4000) })).filter((t) => t.title && t.instruction) : [];
        if (!list.length) return 'Hata: tasks boş ya da geçersiz (her biri title + instruction içermeli, en çok 4).';
        const limit = Math.min(4, Math.max(1, Math.round(Number(req.delegateMax)) || 2));
        const ok = await approve({ tool: 'delegate', summary: tx('delegatePlan', uiLang).replace('{n}', String(list.length)).replace('{k}', String(limit)), preview: list.map((t, i) => `${i + 1}. ${t.title}\n   ${t.instruction.slice(0, 300)}`).join('\n') });
        if (!ok) return 'Kullanıcı reddetti: alt görev planı onaylanmadı.';
        // Alt ajan ana sohbeti görmez; yalnız ana hedefin kısa özeti (son kullanıcı mesajı) + modelin yazdığı ortak bağlam geçer (sır maskeli)
        const lastUser = [...(Array.isArray(req.messages) ? req.messages : [])].reverse().find((m) => m && m.role === 'user' && typeof m.text === 'string');
        const shared = typeof (input && input.context) === 'string' ? input.context.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 1500) : '';
        const briefOf = (t) => scrubSecrets([lastUser ? `[Ana görev (özet)] ${lastUser.text.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 600)}` : '', shared ? `[Ortak bağlam] ${shared}` : '', `[Senin alt görevin] ${t.instruction}`].filter(Boolean).join('\n\n'));
        const results = new Array(list.length);
        let next = 0;
        const worker = async () => {
          while (next < list.length && !run.abort.signal.aborted) {
            const i = next++; const t = list[i];
            const id = 'sub-' + require('crypto').randomBytes(4).toString('hex');
            let text = '';
            const sink = { approve, onEvent: (ev) => { if (ev && ev.type === 'text' && typeof ev.text === 'string') text = (text + ev.text).slice(-6000); } };
            const base = { runId: id, mode: 'agent', model: req.model, thinking: req.thinking, maxTokens: req.maxTokens, lang: req.lang, label: '↳ ' + t.title, profile: req.profile, noNet: req.noNet === true, autoApproveEdits: req.autoApproveEdits, autoSafeCommands: req.autoSafeCommands, allowCommands: req.allowCommands, maxSteps: 15, persona: req.persona, instructions: req.instructions, messages: [{ role: 'user', text: briefOf(t) }] };
            subIds.add(id);
            let r = await handleRun(null, { ...base, worktree: !!awt }, sink);
            if (!r.success && r.error === 'worktree') r = await handleRun(null, base, sink); // git deposu değilse ortak klasörde, klasör kilidiyle sırayla
            const fin = board.get(id);
            const inWt = !!(awt && awt._find(id));
            results[i] = `${i + 1}. «${t.title}»: ${r.success ? 'bitti' : (run.abort.signal.aborted ? 'iptal' : 'hata')} · ${fin ? fin.files.length : 0} dosya${inWt ? ' (ayrı çalışma ağacında; kullanıcı Ayarlar > Yapay zekâ bölümünden birleştirir)' : ''}\n${scrubSecrets(text.trim().slice(-1200))}`;
          }
        };
        await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));
        return results.map((x, i) => x || `${i + 1}. «${list[i].title}»: çalıştırılmadı`).join('\n\n');
      };
      let nudges = 0; // küçük modeller araç çıktısından sonra boş/yarım dönebilir: en çok 3 kez "devam et" uyarısı
      let lastCmdFailed = false;
      const tracker = guard.createFailureTracker(req.maxRepeat);
      let halted = false;
      let verifyRounds = 0;
      const loopGuard = flow.createLoopGuard(3); let loopHint = null; // döngü bekçisi (aynı çağrı/aynı sonuç)
      for (let step = 0; step < (agent ? maxSteps : 1); step++) {
        const turn = await call(cfg, system, messages, agent ? [...TOOLS, ...(delegateOn ? [DELEGATE_TOOL] : []), ...mcpTools, ...extTools.defs()] : null, (text) => emit({ type: 'text', text }), run.abort.signal);
        total.in += turn.usage.in; total.out += turn.usage.out;
        const uses = turn.content.filter((b) => b.type === 'tool_use');
        if (!agent) break;
        if (!uses.length) {
          const hadText = turn.content.some((b) => b.type === 'text' && b.text.trim());
          const stalled = step > 0 && (!hadText || (lastCmdFailed && req.autonomy && req.autonomy !== 'ask'));
          if (stalled && nudges < 3 && step < maxSteps - 1 && !run.abort.signal.aborted) {
            nudges++;
            messages.push({ role: 'assistant', content: turn.content.length ? turn.content : [{ type: 'text', text: '…' }] });
            messages.push({ role: 'user', content: lastCmdFailed
              ? 'Komut başarısız oldu. Hata mesajındaki dosyayı düzeltmek için replace_in_file veya write_file aracını ÇAĞIR, sonra komutu run_command ile tekrar çalıştır. Soru sorma.'
              : 'Devam et: görev bitmediyse bir sonraki aracı çağır; bittiyse yaptıklarını iki cümleyle özetle.' });
            continue;
          }
          // Doğrulama kapısı (isteğe bağlı): dosya değiştiyse projenin kendi doğrulama komutları çalışır; başarısızsa model düzeltir (en çok 2 tur)
          if (req.verify && ctx.changed.size && verifyRounds < 2 && step < maxSteps - 1 && !run.abort.signal.aborted && ctx.profile.mode !== 'readonly') {
            const cmds = flow.detectVerifyCommands({ readText: (rel) => { try { return fs.readFileSync(path.join(root, rel), 'utf8'); } catch { return null; } }, exists: (rel) => fs.existsSync(path.join(root, rel)) });
            if (cmds.length) {
              verifyRounds++;
              const res = [];
              for (const c of cmds) {
                const t0 = Date.now();
                const out = await runTool('run_command', { command: c }, ctx).catch((e) => 'çıkış hatası: ' + e.message);
                const denied = /^Kullanıcı reddetti|^Komut çalıştırma ayarlardan|^Salt okunur|^Klasör profili|^Testler profili/.test(out);
                actionLog.add(runId, { at: t0 - runT0, tool: 'verify', target: c, risk: 'write', ok: !/^çıkış hatası:/.test(out) && !denied, ms: Date.now() - t0 });
                if (denied) { res.length = 0; break; }
                res.push({ cmd: c, ok: !/^çıkış hatası:/.test(out), text: out });
              }
              if (res.length) {
                const bad = res.filter((r) => !r.ok);
                const names = (bad.length ? bad : res).map((r) => r.cmd).join(', ');
                if (!bad.length) { emit({ type: 'text', text: tx('verifyPass', uiLang).replace('{cmds}', names) }); break; }
                if (verifyRounds >= 2) { emit({ type: 'text', text: tx('verifyUnfixed', uiLang).replace('{cmds}', names) }); break; }
                emit({ type: 'text', text: tx('verifyFail', uiLang).replace('{cmds}', names) });
                messages.push({ role: 'assistant', content: turn.content.length ? turn.content : [{ type: 'text', text: '…' }] });
                messages.push({ role: 'user', content: flow.buildVerifyMessage(res) });
                continue;
              }
            }
          }
          break;
        }
        messages.push({ role: 'assistant', content: turn.content });
        const results = [];
        run.cpN = (run.cpN || 0) + 1; // kontrol noktası adımı (G2): bu asistan turundaki yazmalar tek adımdır
        for (const u of uses) {
          if (run.abort.signal.aborted) break;
          emit({ type: 'tool', id: u.id, name: u.name, input: u.name === 'write_file' ? { path: u.input.path, bytes: String(u.input.content || '').length } : u.name === 'edit_lines' ? { path: u.input.path, edits: Array.isArray(u.input.edits) ? u.input.edits.length : 0 } : u.input });
          let out; let isError = false;
          // Yazma kilidi: başka bir ajan bu dosyayı bu çalıştırma sürerken değiştirdiyse yazma reddedilir (üst üste ezme olmasın)
          const toolT0 = Date.now();
          let held = FILE_EDIT_TOOLS.has(u.name) && typeof u.input.path === 'string' ? board.holder(runId, path.resolve(root || '', u.input.path)) : null;
          // Klasör yazma kilidi (G4): aynı klasörde aynı anda tek ajan yazar; kilit başkasındaysa sırası beklenir (en çok 90 sn), sonra yazma reddedilir
          let rootHeld = null;
          if (!held && FILE_EDIT_TOOLS.has(u.name)) {
            rootHeld = board.claimWriter(runId);
            if (rootHeld) {
              emit({ type: 'text', text: tx('rootWait', uiLang).replace('{agent}', rootHeld) });
              board.setStatus(runId, 'queued'); send('ai:runs', board.snapshot());
              for (let w = 0; w < 180 && rootHeld && !run.abort.signal.aborted; w++) { await new Promise((r) => setTimeout(r, 500)); rootHeld = board.claimWriter(runId); }
              board.setStatus(runId, 'running'); send('ai:runs', board.snapshot());
            }
          }
          if (held) { out = tx('fileLocked', uiLang).replace('{agent}', held); isError = true; }
          else if (rootHeld) { out = tx('rootLocked', uiLang).replace('{agent}', rootHeld); isError = true; held = rootHeld; }
          else if (u.name === 'delegate_tasks' && delegateOn) { try { out = await delegate(u.input); } catch (err) { out = 'Hata: ' + err.message; isError = true; } }
          else if ((loopHint = loopGuard.check(u.name, u.input))) { out = loopHint; isError = true; } // aynı çağrı + aynı sonuç: çalıştırma, onay isteme, modeli yönlendir
          else {
            try { out = await runTool(u.name, u.input, ctx); } catch (err) { out = 'Hata: ' + err.message; isError = true; }
            if (FILE_EDIT_TOOLS.has(u.name) || (typeof out === 'string' && out.includes('[komut etkisi]'))) loopGuard.reset(); else loopGuard.record(u.name, u.input, String(out));
          }
          if (FILE_EDIT_TOOLS.has(u.name)) checkpoints.seal(runId, run.cpN);
          if (typeof out === 'string' && out.startsWith('Kullanıcı reddetti') && run.denyReason) { out += ` Gerekçe (kullanıcı): ${run.denyReason}`; run.denyReason = ''; } // ajan aynı hatayı tekrarlamasın
          // Komut hata koduyla bittiyse (derleme/test başarısız) kart kırmızı görünsün; model çıktıyı yine okur
          const cmdFailed = u.name === 'run_command' && /^çıkış hatası:/.test(out);
          if (u.name === 'run_command') lastCmdFailed = cmdFailed; // başarısız komuttan sonra model durursa "düzelt" uyarısı gider
          else if (FILE_EDIT_TOOLS.has(u.name) && !isError) lastCmdFailed = false;
          // Klasör hafızası (G22): ajan alt klasörde bir dosyaya dokununca o klasörün NOVA.md/AGENTS.md'si (çalıştırma başına bir kez) sonuca eklenir; enjeksiyon taramasından da geçer (aşağıda)
          if (!isError && !held && root && u.input && typeof u.input.path === 'string') { const fm = projMem.folderMemory(root, u.input.path, run.memSeen); if (fm) out += fm; }
          // Prompt-enjeksiyon (G15): dış içerikte modele yönelik talimat kalıbı varsa uyar, o turdan sonra otomatik onayı kapat (sezgi; içerik değişmez)
          if (!FILE_EDIT_TOOLS.has(u.name) && !held && typeof out === 'string') {
            const inj = injection.scanInjection(out);
            if (inj.length) {
              out = injection.MODEL_NOTE + out;
              if (!run.tainted) { run.tainted = true; ctx.autoApproveEdits = false; ctx.autoSafeCommands = false; emit({ type: 'text', text: tx('injNote', uiLang) }); }
              emit({ type: 'injection', id: u.id, kinds: inj });
              actionLog.add(runId, { at: toolT0 - runT0, tool: 'injection-warn', target: inj.join(','), risk: 'read', ok: true, ms: 0 });
            }
          }
          const rep = tracker.record(u.name, u.input, isError || cmdFailed);
          if (rep === 'warn') out += tx('repeatWarn', uiLang);
          if (rep === 'stop') halted = true;
          if (!held) actionLog.add(runId, { at: toolT0 - runT0, tool: u.name, ms: Date.now() - toolT0, ok: !isError && !cmdFailed, risk: u.name === 'run_command' ? guard.classifyCommand(u.input && u.input.command).level : undefined, target: u.name === 'run_command' ? String(u.input && u.input.command || '') : u.name === 'search_text' ? String(u.input && u.input.query || '') : String(u.input && (u.input.path || u.input.name) || u.name) });
          emit({ type: 'tool_result', id: u.id, ok: !isError && !cmdFailed, text: clip(out, 1500) });
          board.tool(runId, u.name, toolT0, Date.now() - toolT0, !isError && !cmdFailed); // yalnız ad + süre + başarı (girdi/çıktı yok)
          for (const f of ctx.changed) board.touch(runId, f);
          board.step(runId, step + 1); send('ai:runs', board.snapshot());
          results.push({ type: 'tool_result', tool_use_id: u.id, content: clean(out), ...(isError ? { is_error: true } : {}) });
        }
        if (run.abort.signal.aborted) break;
        if (halted) { emit({ type: 'text', text: '\n\n' + tx('repeatFail', uiLang).replace('{n}', String(tracker.max)) }); break; }
        messages.push({ role: 'user', content: results });
        // Tek adım kipi: her araç turundan sonra kullanıcı devam/dur der (onay kartı)
        if (req.stepMode && step < maxSteps - 1) {
          const go = await approve({ tool: 'step', summary: tx('stepAsk', uiLang), preview: flow.stepSummary(uses.map((x) => ({ name: x.name, target: x.input && (x.input.path || x.input.command || x.input.query) }))) });
          if (!go) { emit({ type: 'text', text: tx('stepStopped', uiLang) }); break; }
        }
        if (step === maxSteps - 1) emit({ type: 'text', text: '\n\n_(Adım sınırına ulaşıldı.)_' });
      }
      emit({ type: 'done', usage: total, changed: [...ctx.changed] });
      board.setStatus(runId, 'done');
      return { success: true };
    } catch (err) {
      if (run.abort.signal.aborted) { emit({ type: 'done', cancelled: true }); board.setStatus(runId, 'cancelled'); return { success: true }; }
      const msg = String(err && err.message || err);
      emit({ type: 'error', error: msg.replace(/sk-[\w-]{8,}/g, '<API_KEY>').slice(0, 400) });
      board.setStatus(runId, 'error', { error: msg.replace(/sk-[\w-]{8,}/g, '<API_KEY>') });
      return { success: false, error: 'failed' };
    } finally {
      for (const resolve of run.pending.values()) resolve(false);
      for (const c of run.procs) killTree(c);
      runs.delete(runId);
      board.setStatus(runId, 'cancelled'); // bitiş yolu atlandıysa kayıt asılı kalmasın (bitmişse dokunmaz)
      if (wtEntry) { try { await awt.finish(runId); } catch { /* commit edilemedi: ağaç durur, kullanıcı panelden görür */ } }
      if (req.mode === 'agent') { const fin = board.get(runId); if (fin) { getHistory().record(fin); if (!sub) notifyFinished(fin, uiLang); } } // ayar kapalıysa hiçbir şey yazılmaz
      send('ai:runs', board.snapshot());
    }
  };
  ipcMain.handle('ai:run', async (_e, req) => (req && typeof req === 'object' && !Array.isArray(req) ? handleRun(_e, req) : { success: false, error: 'invalid-run' }));

  // Model bağlam penceresi (yalnız loopback Ollama /api/show); model adı doğrulanır, sonuç saklanmaz
  // Referans kitaplık (G25): klasörü KULLANICI diyalogla seçer (renderer yol veremez); dizin yalnız bellekte, yol userData/library.json'da. Ağ yok.
  const lib = require('./library.cjs');
  const libFile = () => require('path').join(require('electron').app.getPath('userData'), 'library.json');
  let libState = { folder: '', index: null, at: 0 };
  try { const j = JSON.parse(require('fs').readFileSync(libFile(), 'utf8')); if (j && typeof j.folder === 'string') libState.folder = j.folder; } catch { /* yok */ }
  const libBuild = (force) => {
    if (!libState.folder) return null;
    if (force || !libState.index || Date.now() - libState.at > 60000) { libState.index = lib.build(libState.folder); libState.at = Date.now(); }
    return libState.index;
  };
  const libStatus = () => { const i = libBuild(false); return { folder: libState.folder, files: i ? i.files : 0, chunks: i ? i.chunks.length : 0, truncated: !!(i && i.truncated) }; };
  const libSave = () => { try { require('fs').writeFileSync(libFile(), JSON.stringify({ folder: libState.folder })); } catch { /* yazılamadı */ } };
  // Ajan değerlendirme (G76): tanımlar çalışma klasörünün .nova/evals dizininden; renderer yalnız AD verir (yol vermez). command kontrolleri confirmedCommands === true ister.
  const evalMod = require('./evals.cjs');
  ipcMain.handle('ai:evalList', () => {
    const root = getRoot();
    if (!root) return { success: false, error: 'no-root', evals: [], errors: [] };
    const l = evalMod.load(root);
    return { success: true, evals: l.evals.map((e) => ({ name: e.name, prompt: e.prompt, checks: e.checks.map((c) => ({ type: c.type, command: c.type === 'command' ? c.command : '' })) })), errors: l.errors };
  });
  ipcMain.handle('ai:evalCheck', async (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    const root = getRoot();
    if (!root || typeof o.name !== 'string') return { success: false, error: 'invalid' };
    const ev = evalMod.load(root).evals.find((x) => x.name === o.name);
    if (!ev) return { success: false, error: 'not-found' };
    const { exec } = require('child_process');
    const deps = {
      resolve: resolveInRoot, isSafe: isSafeCommand,
      exec: (cmd, cwd) => new Promise((resolve) => { exec(cmd, { cwd, timeout: 180000, maxBuffer: 1024 * 1024, windowsHide: true }, (err) => resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0 })); }),
    };
    return { success: true, results: await evalMod.check(root, ev, deps, o.confirmedCommands === true) };
  });
  // Bağımlılık taraması (G52): `npm audit --json` paket adı/sürümlerini npm kayıt sunucusuna gönderir → YALNIZ confirmed === true ile; kök ve package-lock.json şart
  ipcMain.handle('ai:auditRun', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return Promise.resolve({ success: false, error: 'not-confirmed' });
    const root = getRoot();
    if (!root) return Promise.resolve({ success: false, error: 'no-root' });
    const fsx = require('fs'); const pathx = require('path');
    // Python (G52): package-lock.json yoksa requirements.txt + PATH'te pip-audit varsa o çalışır (kabuksuz execFile; paket adı/sürümü PyPI/OSV'ye gider — onay metni belirtir)
    if (!fsx.existsSync(pathx.join(root, 'package-lock.json'))) {
      if (!fsx.existsSync(pathx.join(root, 'requirements.txt'))) return Promise.resolve({ success: false, error: 'no-lock' });
      return new Promise((resolve) => {
        require('child_process').execFile('pip-audit', ['-r', 'requirements.txt', '-f', 'json', '--progress-spinner', 'off'], { cwd: root, timeout: 120000, maxBuffer: 4 * 1024 * 1024, windowsHide: true }, (err, stdout) => {
          const out = String(stdout || '');
          if (!out.trim()) return resolve({ success: false, error: err && err.code === 'ENOENT' ? 'no-lock' : err && err.killed ? 'timeout' : 'failed' });
          resolve({ success: true, json: out.slice(0, 2 * 1024 * 1024) });
        });
      });
    }
    return new Promise((resolve) => {
      require('child_process').exec('npm audit --json', { cwd: root, timeout: 90000, maxBuffer: 4 * 1024 * 1024, windowsHide: true }, (err, stdout) => {
        const out = String(stdout || '');
        if (!out.trim()) return resolve({ success: false, error: err && err.killed ? 'timeout' : 'failed' });
        resolve({ success: true, json: out.slice(0, 2 * 1024 * 1024) });
      });
    });
  });
  // IDE'yi yerel MCP sunucusu olarak sun (G60): varsayılan kapalı; açmak confirmed === true ister; yalnız loopback + belirteç + salt okunur
  const ideMcp = require('../mcp/mcp-ide-server.cjs').create({ getRoot });
  ipcMain.handle('ai:ideMcpStatus', () => ideMcp.status());
  ipcMain.handle('ai:ideMcpSet', async (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (typeof o.enabled !== 'boolean') return { success: false, error: 'invalid' };
    if (!o.enabled) return { success: true, ...(await ideMcp.stop()) };
    if (o.confirmed !== true) return { success: false, error: 'not-confirmed' };
    try { return { success: true, ...(await ideMcp.start()) }; } catch { return { success: false, error: 'failed' }; }
  });
  ipcMain.handle('ai:extToolsSet', (_e, list) => ({ count: Array.isArray(list) ? extTools.set(list) : 0 }));
  ipcMain.handle('ai:extToolResult', (_e, id, ok, text) => (Number.isInteger(id) && typeof ok === 'boolean' ? extTools.result(id, ok, text) : false));
  // Kontrol noktaları (G2): liste/plan salt okunur; geri yükleme `confirmed === true` ve açık dosya seçimi ister (yol renderer'dan değil, kayıtlı adlardan)
  ipcMain.handle('ai:cpList', (_e, runId) => (typeof runId === 'string' ? checkpoints.list(runId) : []));
  ipcMain.handle('ai:cpPlan', (_e, runId, turn) => (typeof runId === 'string' && Number.isInteger(turn) ? checkpoints.plan(runId, turn) : []));
  ipcMain.handle('ai:cpApply', async (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return { success: false, error: 'not-confirmed' };
    if (typeof o.runId !== 'string' || !Number.isInteger(o.turn) || !Array.isArray(o.files) || o.files.length > 200) return { success: false, error: 'invalid' };
    const r = await checkpoints.apply(o.runId, o.turn, o.files, { resolve: resolveInRoot, snap: (f) => (localHistory ? localHistory.snapshot(f, undefined, 'agent').catch(() => false) : Promise.resolve(false)) });
    return { success: true, ...r };
  });
  // Yerel anlamsal kod dizini (G18): yalnız loopback Ollama gömme uç noktası; build açık onay (confirmed) ister, arka planda çalışır, iptal edilir; kod metni önbelleğe yazılmaz
  const sem = require('./semindex.cjs');
  let semRun = null; // { ac, done, total, error }
  const semBase = () => safeBase('ollama').replace(/\/v1$/, '');
  ipcMain.handle('ai:semStatus', () => ({ ...sem.status(getRoot()), building: !!(semRun && !semRun.finished), done: semRun ? semRun.done : 0, total: semRun ? semRun.total : 0, error: semRun && semRun.finished ? semRun.error : '' }));
  ipcMain.handle('ai:semBuild', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return { success: false, error: 'not-confirmed' };
    const root = getRoot();
    if (!root) return { success: false, error: 'no-root' };
    if (semRun && !semRun.finished) return { success: false, error: 'busy' };
    const run = { ac: new AbortController(), done: 0, total: 0, error: '', finished: false };
    semRun = run;
    sem.build(root, { base: semBase(), signal: run.ac.signal, progress: (p) => { run.done = p.done; run.total = p.total; } })
      .then((r) => { run.error = r.ok ? '' : r.error; }, () => { run.error = 'failed'; }).finally(() => { run.finished = true; });
    return { success: true };
  });
  ipcMain.handle('ai:semCancel', () => { if (semRun && !semRun.finished) semRun.ac.abort(); return { success: true }; });
  ipcMain.handle('ai:semClear', () => { if (semRun && !semRun.finished) semRun.ac.abort(); const r = getRoot(); if (r) sem.clear(r); semRun = null; return sem.status(r); });
  // Otomatik tazeleme (G18): kullanıcı seçtiyse (opts.refresh) ve dizin zaten kuruluysa, aramadan önce değişen dosyalar arka planda artımlı gömülür (en çok dakikada bir; yerel model, içerik cihazdan çıkmaz)
  let semAutoAt = 0;
  const semAutoRefresh = (root) => {
    if (!sem.status(root).ready || (semRun && !semRun.finished) || Date.now() - semAutoAt < 60000) return false;
    semAutoAt = Date.now();
    const run = { ac: new AbortController(), done: 0, total: 0, error: '', finished: false };
    semRun = run;
    sem.build(root, { base: semBase(), signal: run.ac.signal, progress: (p) => { run.done = p.done; run.total = p.total; } }).then((r) => { run.error = r.ok ? '' : r.error; }, () => { run.error = 'failed'; }).finally(() => { run.finished = true; });
    return true;
  };
  ipcMain.handle('ai:semSearch', async (_e, query, opts) => {
    const root = getRoot();
    if (!root || typeof query !== 'string' || !query.trim()) return { success: false, error: 'empty', hits: [] };
    if (opts && typeof opts === 'object' && opts.refresh === true) semAutoRefresh(root);
    const r = await sem.query(root, query, { base: semBase(), signal: AbortSignal.timeout(30000), scrub: scrubSecrets });
    return { success: r.ok, error: r.error, hits: r.hits };
  });
  // Ajan çalışma ağaçları (G26): liste/fark salt okunur; birleştir/geri al/at `confirmed === true` ister, kimlik biçimi doğrulanır (yol renderer'dan gelmez)
  const wtId = (v) => (typeof v === 'string' && /^[A-Za-z0-9-]{4,40}$/.test(v) ? v : '');
  // Geliştirme kapsayıcısı + ajan (G75): durum salt okunur; başlatma `confirmed === true` + güvenilir klasör ister (ilk çağrı tam komutu döndürür); yol renderer'dan gelmez (açık klasör)
  ipcMain.handle('ai:ctrStatus', async () => ({ ...containers.status(), docker: await containers.dockerAvailable() }));
  ipcMain.handle('ai:ctrStart', async (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    const root = getRoot();
    if (!root) return { ok: false, error: 'no-folder' };
    if (!isTrustedFolder(root)) return { ok: false, error: 'untrusted' };
    const opts = { image: typeof o.image === 'string' ? o.image : '', local: o.local === true, network: o.network !== false };
    const p = containers.plan(root, opts);
    if (!p) return { ok: false, error: 'invalid' };
    if (o.confirmed !== true) return { ok: false, error: 'not-confirmed', cmd: p.cmd };
    return containers.start(root, opts);
  });
  ipcMain.handle('ai:ctrStop', async () => containers.stop());
  ipcMain.handle('ai:wtList', async () => (awt ? awt.list() : []));
  ipcMain.handle('ai:wtPreview', async (_e, id) => (awt && typeof id === 'string' && wtId(id) ? awt.preview(id, scrubSecrets) : { ok: false, error: 'invalid' }));
  ipcMain.handle('ai:wtAct', async (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (!awt || !wtId(o.id) || !['merge', 'undo', 'discard'].includes(o.action)) return { ok: false, error: 'invalid' };
    if (o.confirmed !== true) return { ok: false, error: 'not-confirmed' };
    return o.action === 'merge' ? awt.merge(o.id) : o.action === 'undo' ? awt.undoMerge(o.id) : awt.discard(o.id);
  });
  ipcMain.handle('ai:libraryStatus', () => libStatus());
  ipcMain.handle('ai:libraryChoose', async () => {
    const w = getWindow();
    const r = await dialog.showOpenDialog(w && !w.isDestroyed() ? w : undefined, { properties: ['openDirectory'] });
    if (r.canceled || !r.filePaths[0]) return libStatus();
    libState = { folder: r.filePaths[0], index: null, at: 0 }; libSave(); libBuild(true);
    return libStatus();
  });
  ipcMain.handle('ai:libraryClear', () => { libState = { folder: '', index: null, at: 0 }; libSave(); return libStatus(); });
  ipcMain.handle('ai:librarySearch', (_e, query) => {
    if (typeof query !== 'string' || !query.trim()) return { success: false, error: 'empty', hits: [] };
    const i = libBuild(false);
    if (!i) return { success: false, error: 'no-library', hits: [] };
    return { success: true, hits: lib.search(i, query.slice(0, 500)).map((h) => ({ file: h.file, text: scrubSecrets(h.text) })) };
  });
  ipcMain.handle('ai:modelContext', async (_e, model) => {
    const base = safeBase('ollama').replace(/\/v1$/, '');
    if (!isLoopback(base)) return { success: false, error: 'not-local' };
    return modelInfo.modelContext({ base, model, signal: AbortSignal.timeout(4000) });
  });
  ipcMain.handle('ai:projectInstructions', () => {
    const r = getRoot();
    const proj = r ? describeProjectInstructions(r) : null;
    const user = projMem.describeUserMemory();
    const folders = r ? projMem.countFolderMemories(r) : 0;
    return proj || user || folders ? { ...(proj || { file: '', chars: 0, truncated: false, max: 0 }), user, folders } : null;
  });
  // Ders ekleme (G9): yalnız açık onayla (confirmed === true); metin ≤1200, sırlar temizlenir, yalnız proje yönerge dosyasının sonuna eklenir
  ipcMain.handle('ai:appendLesson', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return { success: false, error: 'not-confirmed' };
    const r = getRoot();
    if (!r) return { success: false, error: 'no-root' };
    const d = new Date(); const p = (n) => String(n).padStart(2, '0');
    return projMem.appendLesson(r, typeof o.text === 'string' ? o.text : '', findProjectInstructions, scrubSecrets, `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`);
  });
  ipcMain.handle('ai:runs', () => board.snapshot());
  // Eylem günlüğü (yalnız bellekte): runId doğrulanır; çıktı sır maskeli. markdown: dışa aktarma için hazır metin
  ipcMain.handle('ai:actionLog', (_e, runId) => {
    const id = typeof runId === 'string' && /^[\w-]{1,64}$/.test(runId) ? runId : '';
    if (!id) return { entries: [], markdown: '' };
    const entries = actionLog.list(id);
    return { entries, markdown: guard.logToMarkdown(entries) };
  });
  ipcMain.handle('ai:history', () => getHistory().list());
  ipcMain.handle('ai:historyEnable', (_e, on) => ({ success: getHistory().setEnabled(on === true) }));
  ipcMain.handle('ai:historyClear', () => ({ success: getHistory().clear() }));
  ipcMain.handle('ai:runsClear', () => { board.clearFinished(); send('ai:runs', board.snapshot()); return { success: true }; });

  ipcMain.handle('ai:complete', async (_e, req) => {
    const id = String(req && req.id || '');
    if (!id || id.length > 40) return { success: false, error: 'invalid' };
    for (const a of completions.values()) a.abort();
    completions.clear();
    const ac = new AbortController();
    completions.set(id, ac);
    try {
      return await completeCode({ prefix: req.prefix, suffix: req.suffix, fileName: req.fileName, maxTokens: req.maxTokens, temperature: req.temperature, prefixChars: req.prefixChars, suffixChars: req.suffixChars, count: req.count, languageId: req.languageId, singleLine: req.singleLine === true, stopAtBlank: req.stopAtBlank === true, model: req.model, lineMode: req.lineMode === true }, ac.signal);
    } catch (err) {
      return { success: false, error: ac.signal.aborted ? 'aborted' : (err && err.name === 'TimeoutError' ? 'timeout' : 'unavailable') };
    } finally {
      if (completions.get(id) === ac) completions.delete(id);
    }
  });

  ipcMain.handle('ai:completeWarm', (_e, model) => warmCompletion(model));

  ipcMain.handle('ai:completeCancel', (_e, id) => {
    const a = completions.get(String(id));
    if (a) a.abort();
    return { success: true };
  });

  ipcMain.handle('ai:cancel', (_e, runId) => {
    const run = runs.get(String(runId));
    if (run) abortRun(run);
    return { success: true };
  });

  // allow: true/false ya da (satır satır kabul) seçilen değişiklik sıra numaraları dizisi (partial-edit.cjs; geçersiz girdi temizlenir)
  // reason (isteğe bağlı): reddederken ajana giden gerekçe; yalnız ret kararında ve temizlenmiş olarak saklanır
  ipcMain.handle('ai:approve', (_e, runId, id, allow, reason) => {
    const run = runs.get(String(runId));
    const resolve = run && run.pending.get(String(id));
    if (resolve) { run.pending.delete(String(id)); const v = cleanApproval(allow); run.denyReason = v === false || (Array.isArray(v) && !v.length) ? cleanReason(reason) : ''; resolve(v); }
    return { success: !!resolve };
  });

  // Dikte: ses yalnız bu bilgisayardaki whisper.cpp sunucusuna (yerel rastgele port; model kurulu ggml-*.bin dosyalarından seçilir, varsayılan small) gider;
  // ses cihazdan çıkmaz. Renderer adres/model belirleyemez. Sunucu kapalıysa uygulama kendisi başlatır (ensureWhisper).
  ipcMain.handle('ai:transcribe', async (_e, req) => {
    try {
      const buf = req && req.audio;
      if (!(buf instanceof ArrayBuffer || ArrayBuffer.isView(buf)) || buf.byteLength > MAX_AUDIO || buf.byteLength < 200) return { success: false, error: 'invalid-audio' };
      if (!(await ensureWhisper(typeof req.model === 'string' ? req.model : ''))) return { success: false, error: 'no-whisper' };
      const mime = /^audio\/(webm|ogg|mp4|mpeg|wav)/.test(String(req.mime)) ? String(req.mime).split(';')[0] : 'audio/webm';
      const form = new FormData();
      form.append('file', new Blob([buf], { type: mime }), 'dictation.' + mime.split('/')[1]);
      form.append('model', 'whisper-1');
      if (req.lang && /^[a-z]{2}$/.test(req.lang)) form.append('language', req.lang);
      // Doğruluk: sıcaklık 0 + dilde bir başlangıç ipucu (Whisper "prompt"); Türkçede teknik sözcükler ve noktalama daha iyi çıkar
      form.append('temperature', '0');
      form.append('response_format', 'json');
      const HINT = {
        tr: 'Bu bir yazılım geliştirme konuşmasıdır. Türkçe, düzgün noktalama ve büyük harflerle yazılır. Terimler: React, TypeScript, JavaScript, fonksiyon, bileşen, değişken, commit, branch, API, Ollama, Electron, klasör, dosya, hata ayıklama.',
        en: 'This is a software development conversation. Terms: React, TypeScript, JavaScript, function, component, variable, commit, branch, API, Ollama, Electron.'
      };
      if (HINT[req.lang]) form.append('prompt', HINT[req.lang]);
      const res = await fetch(whisper.root() + '/v1/audio/transcriptions', { method: 'POST', body: form, signal: AbortSignal.timeout(90000) });
      if (!res.ok) return { success: false, error: 'http' };
      const json = await res.json();
      return { success: true, text: String(json.text || '').slice(0, 20000) };
    } catch {
      return { success: false, error: 'failed' };
    }
  });

  // Kurulu dikte (Whisper) modelleri: ad + boyut. Seçim istemciden yalnız ad olarak gelir (ai:transcribe).
  ipcMain.handle('ai:whisperModels', () => ({ default: DEFAULT_WHISPER, models: listWhisperModels() }));

  // Ollama durumu ve yüklü modeller (yerel; anahtar yok). /v1 ekini atıp yerel API'ye sorar.
  ipcMain.handle('ai:ollamaModels', async () => {
    try {
      const root = safeBase('ollama').replace(/\/v1$/, '');
      const res = await fetch(root + '/api/tags', { signal: AbortSignal.timeout(2500) });
      if (!res.ok) return { running: false, models: [] };
      const json = await res.json();
      const models = (Array.isArray(json.models) ? json.models : []).map((m) => String(m.name || '')).filter(Boolean).slice(0, 100);
      return { running: true, models };
    } catch {
      return { running: false, models: [] };
    }
  });

  // Akıllı başlık + takip önerileri: yalnız loopback, saklanmaz; model adı biçim denetiminden geçer.
  ipcMain.handle('ai:insight', async (_e, req) => {
    const r = req && typeof req === 'object' ? req : {};
    return generateInsight({ user: r.user, answer: r.answer, lang: r.lang, model: r.model });
  });

  // Hata ayıklama / test sonucu açıklaması: renderer yalnız metin bağlamı gönderir (≤6000 karakter, scrubSecrets); yalnız loopback Ollama,
  // saklanmaz, çıktı düz metindir (renderer HTML basmaz). Yeni istek öncekini iptal eder.
  let explainAbort = null;
  ipcMain.handle('ai:explain', async (_e, req) => {
    const r = req && typeof req === 'object' ? req : {};
    const kind = r.kind === 'test' || Object.prototype.hasOwnProperty.call(CODE_ASK, r.kind) ? r.kind : 'debug';
    const ctx = scrubSecrets(String(r.context == null ? '' : r.context).slice(0, EXPLAIN_MAX_CONTEXT));
    if (!ctx.trim()) return { success: false, error: 'empty' };
    explainAbort?.abort();
    const ac = new AbortController();
    explainAbort = ac;
    try {
      const out = await sampleOnce({ system: buildExplainPrompt(kind, r.lang), messages: [{ role: 'user', content: ctx }], maxTokens: kind === 'code-edit' ? 1400 : 600, signal: ac.signal, preferModel: r.model });
      const text = cleanExplain(out.text);
      return text ? { success: true, text, model: String(out.model || '') } : { success: false, error: 'empty' };
    } catch (err) {
      if (ac.signal.aborted) return { success: false, error: 'aborted' };
      const m = String(err && err.message || '');
      return { success: false, error: /yerel model yok|model gerekli/.test(m) ? 'no-model' : 'failed' };
    } finally {
      if (explainAbort === ac) explainAbort = null;
    }
  });
  ipcMain.handle('ai:explainCancel', () => { explainAbort?.abort(); return { success: true }; });

  // Commit mesajı taslağı (yerel Ollama): sahnelenmiş değişiklikler ana süreçte toplanır; gizli/kilit/ikili içerik gönderilmez,
  // metin scrubSecrets'ten geçer. Veri yalnız loopback'e gider (adres sabit), saklanmaz. Yerel işlem: GitHub oturumu gerekmez.
  let commitAbort = null;
  ipcMain.handle('ai:commitMessage', async (_e, repoPath) => {
    if (!runGit) return { success: false, error: 'failed' }; // yerel git: GitHub oturumu gerekmez (23.12.2026)
    if (!isValidPath(repoPath)) return { success: false, error: 'invalid-path' };
    const base = safeBase('ollama').replace(/\/v1$/, '');
    if (!isLoopback(base)) return { success: false, error: 'not-local' };
    if (commitAbort) commitAbort.abort(); // yeni istek eskisini keser
    const ac = new AbortController();
    commitAbort = ac;
    try {
      // Model renderer'dan alınmaz: kurulu modellerden commit mesajı için en uygunu otomatik seçilir (electron/ai/ai-commit.cjs)
      return await commitMsg.generateCommitMessage({
        runGit, repoPath, base, signal: ac.signal,
        isSecret: (p) => SECRET_FILE.test(p), scrub: scrubSecrets
      });
    } catch {
      return { success: false, error: 'failed' };
    } finally {
      if (commitAbort === ac) commitAbort = null;
    }
  });
  ipcMain.handle('ai:commitMessageCancel', () => {
    if (commitAbort) commitAbort.abort();
    return { success: true };
  });

  // PR taslağı (G54): dalın ana dala göre farkından başlık + açıklama. Yalnız yerel Ollama (loopback); sonuç yayınlanmaz, arayüz gösterir/kopyalatır.
  let prAbort = null;
  ipcMain.handle('ai:prDraft', async (_e, repoPath) => {
    if (!runGit) return { success: false, error: 'failed' };
    if (!isValidPath(repoPath)) return { success: false, error: 'invalid-path' };
    const base = safeBase('ollama').replace(/\/v1$/, '');
    if (!isLoopback(base)) return { success: false, error: 'not-local' };
    if (prAbort) prAbort.abort();
    const ac = new AbortController();
    prAbort = ac;
    try {
      return await aiPr.generatePr({ runGit, repoPath, base, signal: ac.signal, isSecret: (p) => SECRET_FILE.test(p), scrub: scrubSecrets });
    } catch {
      return { success: false, error: 'failed' };
    } finally {
      if (prAbort === ac) prAbort = null;
    }
  });
  ipcMain.handle('ai:prDraftCancel', () => { if (prAbort) prAbort.abort(); return { success: true }; });

  // AI arama: doğal dil sorgusu -> arama terimleri (yerel Ollama, yalnız loopback). Yalnız sorgu metni gider (scrub'lı); kod/yol gönderilmez, saklanmaz.
  let searchAbort = null;
  ipcMain.handle('ai:searchExpand', async (_e, query) => {
    if (typeof query !== 'string') return { success: false, error: 'invalid' };
    const base = safeBase('ollama').replace(/\/v1$/, '');
    if (!isLoopback(base)) return { success: false, error: 'not-local' };
    if (searchAbort) searchAbort.abort();
    const ac = new AbortController();
    searchAbort = ac;
    try {
      return await aiSearch.expandQuery({ base, query, signal: ac.signal, scrub: scrubSecrets });
    } catch {
      return { success: false, error: 'failed' };
    } finally {
      if (searchAbort === ac) searchAbort = null;
    }
  });
  // Terminalde "# istek" → tek satırlık komut önerisi (G71). Yalnız yerel Ollama; öneri çalıştırılmaz, arayüz satıra yazar.
  let shellAbort = null;
  ipcMain.handle('ai:shellSuggest', async (_e, request, shell) => {
    if (typeof request !== 'string' || typeof shell !== 'string') return { success: false, error: 'invalid' };
    const base = safeBase('ollama').replace(/\/v1$/, '');
    if (!isLoopback(base)) return { success: false, error: 'not-local' };
    if (shellAbort) shellAbort.abort();
    const ac = new AbortController();
    shellAbort = ac;
    try {
      return await aiShell.suggestCommand({ base, request, shell, signal: ac.signal, scrub: scrubSecrets });
    } catch {
      return { success: false, error: 'failed' };
    } finally {
      if (shellAbort === ac) shellAbort = null;
    }
  });
  ipcMain.handle('ai:searchExpandCancel', () => {
    if (searchAbort) searchAbort.abort();
    return { success: true };
  });

  // Özel eğik çizgi komutları: <kök>/.nova/commands/*.md (ad = dosya adı, gövde = istem şablonu; {{args}} yer tutucu)
  ipcMain.handle('ai:commands', () => {
    const root = getRoot();
    if (!root) return [];
    const dir = path.join(root, '.nova', 'commands');
    try {
      return fs.readdirSync(dir).filter((f) => /^[\w-]{1,40}\.md$/.test(f)).slice(0, 50).map((f) => ({
        name: f.slice(0, -3),
        template: fs.readFileSync(path.join(dir, f), 'utf8').slice(0, 8000)
      }));
    } catch { return []; }
  });
  // Şablonu <kök>/.nova/commands/<ad>.md olarak yazar (ad/metin doğrulaması, güvenilen klasör, üzerine yazma yalnız overwrite=true: command-file.cjs)
  ipcMain.handle('ai:commandWrite', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    const root = getRoot();
    return writeCommandFile({ root, trusted: !!root && isTrustedFolder(root), name: o.name, text: o.text, overwrite: o.overwrite });
  });
  // Komut yöneticisi: klasördeki komutları listele (yalnız düz dosyalar) / sil (güvenilen klasör, ad doğrulaması: command-file.cjs)
  ipcMain.handle('ai:commandList', () => {
    const root = getRoot();
    return { success: true, trusted: !!root && isTrustedFolder(root), items: root ? listCommandFiles({ root }) : [] };
  });
  ipcMain.handle('ai:commandDelete', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    const root = getRoot();
    return deleteCommandFile({ root, trusted: !!root && isTrustedFolder(root), name: typeof o.name === 'string' ? o.name : '' });
  });

  // Çalışma alanı ayarı: <kök>/.nova/settings.json (yalnız güvenilen klasör; biçim doğrulaması workspace-settings.cjs, şema/gizlilik süzgeci renderer'da)
  ipcMain.handle('ai:wsSettingsWrite', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    const root = getRoot();
    return writeWorkspaceSettings({ root, trusted: !!root && isTrustedFolder(root), text: typeof o.text === 'string' ? o.text : '', overwrite: o.overwrite === true });
  });
  ipcMain.handle('ai:wsSettingsRead', () => {
    const root = getRoot();
    return readWorkspaceSettings({ root, trusted: !!root && isTrustedFolder(root) });
  });

  // Ollama model yöneticisi (yalnız loopback; ollama-manager.cjs). Çekme internet indirmesi başlatır: confirmed === true zorunlu.
  const ollama = ollamaMgr.create({ safeBase, isLoopback });
  ipcMain.handle('ai:ollamaList', () => ollama.list());
  // Yaklaşık sistem belleği (GB): yalnız model uygunluğu ipucu için; argüman almaz, yalnız iki sayı döner
  ipcMain.handle('ai:systemMemory', () => { const os = require('os'); return { totalGB: Math.round((os.totalmem() / 1e9) * 10) / 10, freeGB: Math.round((os.freemem() / 1e9) * 10) / 10 }; });
  ipcMain.handle('ai:ollamaPull', async (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return { success: false, error: 'not-confirmed' };
    return ollama.pull(typeof o.name === 'string' ? o.name : '', (ev) => send('ai:ollamaPull', ev));
  });
  ipcMain.handle('ai:ollamaPullCancel', () => ({ success: ollama.cancel() }));
  ipcMain.handle('ai:ollamaDelete', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return { success: false, error: 'not-confirmed' };
    return ollama.remove(typeof o.name === 'string' ? o.name : '');
  });
}

const VISION_RE = /llava|vision|(^|[-:_])vl([-:_]|$)|minicpm-v|moondream|bakllava|gemma3|qwen2\.5vl|qwen3-vl|llama4|pixtral/i;
/** Kurulu modeller arasında görsel destekli ilk model (ad kalıbına göre); yoksa null. */
function pickVisionModel(models) {
  const names = (Array.isArray(models) ? models : []).map((m) => m && m.name).filter((n) => typeof n === 'string');
  return names.find((n) => VISION_RE.test(n)) || null;
}
/** Yerel modelde görsel desteği var mı (MCP sampling görsel istediğinde onaydan önce denetlenir). */
async function sampleVision({ fetchImpl = fetch } = {}) {
  const base = safeBase('ollama');
  if (!isLoopback(base)) return false;
  const tags = await fetchImpl(base.replace(/\/v1$/, '') + '/api/tags', { signal: AbortSignal.timeout(4000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return !!pickVisionModel(tags && tags.models);
}

/** MCP sampling için tek seferlik, akışsız yerel model çağrısı (yalnız loopback Ollama). Model kurulu olanlardan otomatik seçilir. */
/** Tercih edilen model (G29): yalnız kurulu modeller arasındaysa ve güvenli ad biçimindeyse kullanılır; değilse otomatik seçim. */
function preferredModel(pref, models) {
  const p = typeof pref === 'string' ? pref.trim() : '';
  if (!p || !/^[\w.:/-]{1,60}$/.test(p) || !Array.isArray(models)) return '';
  const names = models.map((m) => String((m && (m.name || m.model)) || ''));
  return names.find((n) => n === p || n === p + ':latest') || '';
}

async function sampleOnce({ system, messages, maxTokens, signal, fetchImpl = fetch, preferModel }) {
  const base = safeBase('ollama');
  if (!isLoopback(base)) throw new Error('yerel model gerekli');
  const root = base.replace(/\/v1$/, '');
  const tags = await fetchImpl(root + '/api/tags', { signal: AbortSignal.any([signal, AbortSignal.timeout(4000)].filter(Boolean)) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const hasImages = messages.some((m) => Array.isArray(m.images) && m.images.length);
  const model = hasImages ? pickVisionModel(tags && tags.models) : (preferredModel(preferModel, tags && tags.models) || commitMsg.pickCommitModel(tags && tags.models));
  if (!model) throw new Error(hasImages ? 'görsel destekli yerel model yok' : 'kurulu yerel model yok');
  // Görselli mesaj: OpenAI uyumlu içerik parçaları (data URI); yalnız yerel Ollama'ya gider
  const wire = messages.map((m) => (Array.isArray(m.images) && m.images.length
    ? { role: m.role, content: [...(m.content ? [{ type: 'text', text: String(m.content) }] : []), ...m.images.map((i) => ({ type: 'image_url', image_url: { url: `data:${i.mimeType};base64,${i.data}` } }))] }
    : { role: m.role, content: m.content }));
  const res = await fetchImpl(base + '/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.any([signal, AbortSignal.timeout(120000)].filter(Boolean)),
    body: JSON.stringify({ model, stream: false, max_tokens: Math.min(Number(maxTokens) || 1024, 2048), temperature: 0.2, messages: [...(system ? [{ role: 'system', content: String(system) }] : []), ...wire] })
  });
  if (!res.ok) throw new Error('model yanıt vermedi (HTTP ' + res.status + ')');
  const j = await res.json();
  const text = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  if (typeof text !== 'string') throw new Error('boş model yanıtı');
  return { text, model };
}

module.exports = { sampleOnce, preferredModel, sampleVision, pickVisionModel, register, stopWhisper, killAll, stopAll: killAll, _test: { buildExplainPrompt, cleanExplain, setStall, callOpenAI, isTinyModel, parseInsight, cleanPersona, scrubSecrets, isRiskyPath, resolveInRoot, runTool, isSafeCommand, extractToolCalls, completeCode, ensureCompletionModel, pickModel } };
