### tr

- [fix] **Güvenlik: bağ/.. yol çözümü sertleştirildi:** macOS ve Linux'ta çalışma klasöründeki bir symlink dışarıyı gösteriyorsa 'bağ/..' içeren yol, doğrulanan yoldan farklı bir yeri açabiliyordu; koruma artık sözcüksel ve fiziksel çözümün ayrıştığı yolları reddediyor.

### en

- [fix] **Security: hardened link/.. path resolution:** on macOS and Linux a path containing 'link/..' could open a different location than the one validated when a workspace symlink pointed outside; the guard now rejects paths whose lexical and physical resolution differ.
