<script setup lang="ts">
import { IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
</script>

<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-back-button default-href="/rooms" />
                </ion-buttons>
                <ion-title>Help</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding">
            <section>
                <h2>Signing in</h2>
                <p>
                    Type a username and tap Continue. Usernames aren't reserved,
                    so someone else may be using the same name.
                </p>
            </section>

            <section>
                <h2>Rooms</h2>
                <p>
                    Tap a room to join it. You can be in one room at a time.
                    Joining another room deletes the messages from your current room.
                    To make a new room, type a name and tap Create room.
                    Messages sent before you joined a room aren't shown.
                </p>
            </section>

            <section>
                <h2>Messages</h2>
                <p>
                    Blue text can be tapped. Tap a name to send that person a private message,
                    or tap the topic under the room name to change it.
                    Everyone in the room sees the new topic.
                </p>
            </section>

            <section>
                <h2>Private messages</h2>
                <p>
                    A private message only reaches someone who is online.
                    If they are offline, the message is lost,
                    and the app can't show whether it arrived.
                </p>
            </section>

            <section>
                <h2>Connection problems</h2>
                <p>
                    If the connection is lost, the app reconnects by itself.
                    Messages sent while you were offline may be missing.
                </p>
            </section>

            <section>
                <h2>Logging out</h2>
                <p>Logging out deletes all of your messages.</p>
            </section>
        </ion-content>
    </ion-page>
</template>

<style scoped>
section + section {
    margin-top: 24px;
}

h2 {
    margin: 0 0 8px;
}

p {
    margin: 0;
    line-height: 1.5;
}
</style>
