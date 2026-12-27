### tr

- [improve] **Ajan döngü bekçisi:** model aynı aracı aynı girdiyle çağırıp hep aynı sonucu alıyorsa üçüncü çağrı çalıştırılmaz (onay da sorulmaz); tekrar sürerse ajan durur (gerçek yerel modelle denemede görüldü).

### en

- [improve] **Agent loop guard:** when the model keeps calling the same tool with the same input and getting the same result, the third call is not run (no approval prompt); if it keeps repeating the agent stops (seen with a real local model).
