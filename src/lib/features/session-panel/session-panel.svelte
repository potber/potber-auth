<script lang="ts">
	import Fa from 'svelte-fa';
	import Button from '../../components/button/button.svelte';
	import { faCheck, faRightFromBracket } from '@fortawesome/free-solid-svg-icons';
	import { sleep } from '#lib/utils/misc.utils.ts';
	import { redirect } from '#lib/utils/client.utils.ts';

	interface Props {
		session: { username: string };
		accessToken: string;
		redirectUri: string;
	}

	let { session, accessToken, redirectUri }: Props = $props();

	let redirecting = $state(false);
	let signOutIsBusy = $state(false);

	function continueWithSession() {
		redirecting = true;
		redirect(redirectUri, accessToken, 1000);
	}

	async function signOut() {
		signOutIsBusy = true;
		await fetch('/sign-out', { method: 'POST' });
		await sleep(1000);
		location.reload();
	}
</script>

<p class="info-text">
	Du bist angemeldet als: <b>{session.username}</b>
</p>
<Button
	variant="primary"
	text={redirecting ? 'Du wirst weitergeleitet...' : 'Fortfahren'}
	onclick={continueWithSession}
	busy={redirecting}
>
	{#snippet icon()}<Fa icon={faCheck} />{/snippet}
</Button>
<Button variant="primary" text="Abmelden" onclick={signOut} busy={signOutIsBusy}>
	{#snippet icon()}<Fa icon={faRightFromBracket} />{/snippet}
</Button>

<style>
	:global(button) {
		width: 100%;
	}

	:global(button) {
		margin-bottom: 0.5rem;
	}

	.info-text {
		text-align: center;
	}

	.info-text:empty {
		color: transparent;
	}
</style>
