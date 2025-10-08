const WebSocket = require('ws');

const port = 4000;
const wss = new WebSocket.Server({ port });

const clients = new Set();

console.log(`Serveur WebSocket démarré sur ws://localhost:${port}`);

wss.on('connection', (ws) => {
  console.log('Un client est connecté');
  clients.add(ws);

  // Accueil et demande du pseudo
  ws.send(JSON.stringify({ type: 'system', message: 'Bienvenue ! Quel est ton pseudo ?' }));

  ws.on('message', (data) => {
    try {
      const msgObj = JSON.parse(data);

      // Vérifie si le message contient le pseudo ou un message normal
      if (msgObj.type === 'setUsername') {
        ws.username = msgObj.username;
        ws.color = msgObj.color; // Couleur assignée
        ws.send(JSON.stringify({ type: 'system', message: `Pseudo enregistré : ${ws.username}` }));
      }

      if (msgObj.type === 'chat') {
        const chatMessage = {
          type: 'chat',
          username: ws.username,
          message: msgObj.message,
          color: ws.color,
          timestamp: new Date().toLocaleTimeString()
        };
        // Envoie à tous les clients
        clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(chatMessage));
          }
        });
      }

    } catch (err) {
      console.error('Erreur message reçu :', err);
    }
  });

  ws.on('close', () => {
    console.log('Un client s\'est déconnecté');
    clients.delete(ws);
  });
});