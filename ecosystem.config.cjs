module.exports = {
  apps: [
    {
      name: 'cocktail',
      script: 'backend/app.js',
      cwd: __dirname,
      env: {
        NODE_ENV: 'production',
        PORT: '8089',
        APP_BASE_PATH: '/cocktail',
        MONGO_URI: 'mongodb://127.0.0.1:27017/cocktails'
      },
      time: true,
      max_restarts: 10,
      restart_delay: 2000
    }
  ]
};
