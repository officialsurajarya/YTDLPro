// MongoDB initialization script
db = db.getSiblingDB('ytdlpro');

db.createUser({
  user: 'ytdlpro_user',
  pwd: 'ytdlpro_password',
  roles: [
    {
      role: 'readWrite',
      db: 'ytdlpro'
    }
  ]
});

// Create initial collections with indexes
db.createCollection('users');
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });
db.users.createIndex({ createdAt: -1 });

db.createCollection('downloads');
db.downloads.createIndex({ userId: 1 });
db.downloads.createIndex({ createdAt: -1 });
db.downloads.createIndex({ status: 1 });
db.downloads.createIndex({ videoId: 1 });

db.createCollection('histories');
db.histories.createIndex({ userId: 1 });
db.histories.createIndex({ createdAt: -1 });

db.createCollection('settings');
db.settings.createIndex({ userId: 1 }, { unique: true });

db.createCollection('logs');
db.logs.createIndex({ createdAt: -1 });
db.logs.createIndex({ level: 1 });

db.createCollection('playlists');
db.playlists.createIndex({ userId: 1 });

print('MongoDB initialized successfully');
