import { toastController } from '@ionic/vue'
import { close } from 'ionicons/icons'

let current: HTMLIonToastElement | null = null

export async function showError(message: string) {
    await current?.dismiss()

    current = await toastController.create({
        message,
        color: 'warning',
        position: 'top',
        duration: 5000,
        swipeGesture: 'vertical',
        cssClass: 'error-toast',
        buttons: [{ icon: close, role: 'cancel' }],
    })
    await current.present()
}
