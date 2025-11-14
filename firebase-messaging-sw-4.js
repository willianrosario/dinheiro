// Service Worker para notificações em background
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js')

// Configuração do Firebase - valores padrão para evitar erros
// As variáveis reais devem ser configuradas via environment variables
const firebaseConfig = {
  apiKey: "AIzaSyDEMOKEY123456789",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project",
  storageBucket: "demo-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
}

// Inicializar Firebase
try {
  firebase.initializeApp(firebaseConfig)
  const messaging = firebase.messaging()

  messaging.onBackgroundMessage((payload) => {
    console.log('Mensagem recebida em background:', payload)
    
    const notificationTitle = payload.notification?.title || 'Novo Sinal'
    const notificationOptions = {
      body: payload.notification?.body || 'Você tem um novo sinal de trading',
      icon: '/icon.svg',
      badge: '/icon.svg',
      vibrate: [200, 100, 200],
      tag: 'trade-signal',
      requireInteraction: true,
    }

    self.registration.showNotification(notificationTitle, notificationOptions)
  })
} catch (error) {
  console.error('Erro ao inicializar Firebase no Service Worker:', error)
}
