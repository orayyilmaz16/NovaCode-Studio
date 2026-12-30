### tr

- [fix] **Sekme kapatınca bellek sızıntısı giderildi:** her açılıp kapanan editör sekmesi, Monaco'nun komut kayıtları yüzünden bellekte birkaç ayrık öğe bırakıyordu; kayıtlar artık editörle birlikte bırakılıyor.

### en

- [fix] **Fixed memory leak when closing tabs:** every opened and closed editor tab left a few detached items in memory because of Monaco command registrations; they are now released together with the editor.
