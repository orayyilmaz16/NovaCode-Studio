// Şablondan yeni proje penceresini açan olay (menü/palet bu küçük modülü kullanır; pencere bileşeni tembel yüklenir).
export const NEW_PROJECT_EVENT = 'nova:new-project';
export const openNewProject = (): void => { window.dispatchEvent(new CustomEvent(NEW_PROJECT_EVENT)); };
