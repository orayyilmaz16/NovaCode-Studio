### tr

- [fix] **Güncelleme indirmesi:** Eski sürüme dönerken (ve seçilen sürüme geçerken) fark indirme GitHub'da çöküp tam paketi (153 MB) indiriyordu; artık yalnız değişen kısım iner (~34 MB) ve hız düşük görünmez. Kurulmamış bir indirmeden kalan önbellek de bir sonraki indirmeyi bozmuyor.

### en

- [fix] **Update download:** when going back to an older version (or switching to a chosen one) the differential download failed on GitHub and fell back to the full package (153 MB); now only the changed part downloads (~34 MB) and speed no longer looks low. A leftover cache from an uninstalled download no longer breaks the next download.
