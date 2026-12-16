import { alertController } from '@ionic/vue'

export async function confirmLogout(): Promise<boolean> {
    const alert = await alertController.create({
        header: 'Confirm logout?',
        message:
            'After logging out, you cannot send messages as this user. ' +
            'Logging in again with this username creates a new user instead of logging back in. ' +
            'This action cannot be undone.',
        cssClass: 'confirm-alert',
        buttons: [
            { text: 'Cancel', role: 'cancel', cssClass: 'alert-cancel' },
            { text: 'Logout', role: 'confirm', cssClass: 'alert-danger' },
        ],
    })
    await alert.present()

    const { role } = await alert.onDidDismiss()
    return role === 'confirm'
}
