### tr

- [feat] **Eklenti sağlık ölçümü:** çalışan yerel eklentinin yanıt süresi, CPU ve belleği ölçülür; yavaşlarsa ya da çok bellek kullanırsa uyarılır, aşımda durdurulur. Paletten "Eklenti durumunu göster". Her eklenti artık kendi işleminde çalışır. (Chromium sert bellek sınırı vermez: aşım ölçümle ve sonradan yakalanır.)

### en

- [feat] **Extension health monitoring:** a running local extension's response time, CPU and memory are measured; it warns when slow or memory-hungry and is stopped on sustained overuse. Palette: "Show extension status". Each extension now runs in its own process. (Chromium has no hard memory limit: overuse is caught by measurement, after the fact.)
