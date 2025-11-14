import { initializeApp, getApps } from 'firebase/app'
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Inicializar Firebase apenas uma vez
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

// Função para obter token de notificação
export const requestNotificationPermission = async () => {
  try {
    const supported = await isSupported()
    if (!supported) {
      console.log('Notificações push não suportadas neste navegador')
      return null
    }

    const permission = await Notification.requestPermission()
    if (permission === 'granted') {
      const messaging = getMessaging(app)
      const token = await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
      })
      return token
    }
    return null
  } catch (error) {
    console.error('Erro ao solicitar permissão de notificação:', error)
    return null
  }
}

// Função para enviar notificação local
export const sendLocalNotification = (title: string, body: string, icon?: string) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: icon || '/icon.svg',
      badge: '/icon.svg',
      vibrate: [200, 100, 200],
      tag: 'trade-signal',
      requireInteraction: true,
    })
  }
}

// Listener para mensagens em primeiro plano
export const onMessageListener = () =>
  new Promise((resolve) => {
    isSupported().then((supported) => {
      if (supported) {
        const messaging = getMessaging(app)
        onMessage(messaging, (payload) => {
          resolve(payload)
        })
      }
    })
  })

export { app }
