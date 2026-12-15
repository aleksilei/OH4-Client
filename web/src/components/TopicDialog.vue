<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { IonButton, IonInput, modalController } from '@ionic/vue'

const props = defineProps<{
    current: string
}>()

const MAX_LENGTH = 50

const draft = ref(props.current)
const root = ref<HTMLElement>()
const input = ref<InstanceType<typeof IonInput>>()

const length = computed(() => draft.value.trim().length)
const tooLong = computed(() => length.value > MAX_LENGTH)
const canSave = computed(() =>
    length.value > 0 && !tooLong.value && draft.value.trim() !== props.current
)

function save() {
    if (!canSave.value) return
    modalController.dismiss(draft.value.trim(), 'confirm')
}

function cancel() {
    modalController.dismiss(null, 'cancel')
}

onMounted(() => {
    root.value?.closest('ion-modal')?.addEventListener(
        'didPresent',
        () => input.value?.$el.setFocus(),
        { once: true },
    )
})
</script>

<template>
    <form ref="root" class="topic-dialog-content" @submit.prevent="save">
        <h2>Room topic</h2>

        <ion-input
            ref="input"
            v-model="draft"
            fill="outline"
            aria-label="Room topic"
            enterkeyhint="done"
        />

        <div class="topic-meta">
            <span v-if="tooLong" class="topic-error">The topic is too long</span>
            <span class="topic-counter" :class="{ 'topic-error': tooLong }">
                ({{ length }}/{{ MAX_LENGTH }})
            </span>
        </div>

        <div class="topic-buttons">
            <ion-button fill="outline" color="medium" @click="cancel">Cancel</ion-button>
            <ion-button type="submit" fill="outline" color="success" :disabled="!canSave">
                Save
            </ion-button>
        </div>
    </form>
</template>

<style scoped>
.topic-dialog-content {
    padding: 16px;
}

h2 {
    margin: 0 0 12px;
    font-size: 1.1em;
    text-align: center;
}

.topic-meta {
    display: flex;
    gap: 8px;
    margin: 4px 2px 16px;
    font-size: 0.8em;
}

.topic-counter {
    margin-left: auto;
    color: var(--ion-color-medium);
}

.topic-error {
    color: var(--ion-color-danger);
}

.topic-buttons {
    display: flex;
    gap: 12px;
}

.topic-buttons ion-button {
    flex: 1;
    margin: 0;
}
</style>
