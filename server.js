const jsonServer = require('json-server');
const auth = require('json-server-auth');
const fs = require('fs');
const path = require('path');

// Sur Vercel, le dossier du projet est en lecture seule.
// On recopie donc la base dans /tmp, le seul endroit où l'on peut écrire.
let cheminBase = path.join(__dirname, 'db.json');

if (process.env.VERCEL) {
  const copieTemporaire = '/tmp/db.json';
  if (fs.existsSync(copieTemporaire) === false) {
    fs.copyFileSync(cheminBase, copieTemporaire);
  }
  cheminBase = copieTemporaire;
}

const server = jsonServer.create();
const router = jsonServer.router(cheminBase);
const middlewares = jsonServer.defaults();
const rules = auth.rewriter(require('./routes.json'));

// Autorise les sites hébergés sur une autre adresse à appeler cette API.
server.use((requete, reponse, suite) => {
  reponse.header('Access-Control-Allow-Origin', '*');
  reponse.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  reponse.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');

  if (requete.method === 'OPTIONS') {
    return reponse.sendStatus(204);
  }

  suite();
});

server.db = router.db;

server.use(middlewares);
server.use(rules);
server.use(auth);
server.use(router);

// Sur Vercel, on exporte le serveur et c'est Vercel qui l'appelle.
module.exports = server;

// En local, on l'allume nous-mêmes sur le port 3000.
if (!process.env.VERCEL) {
  server.listen(3000, () => {
    console.log('🚀 JSON Server Auth is running on port 3000');
  });
}