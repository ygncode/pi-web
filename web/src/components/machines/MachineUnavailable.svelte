<script>
  // Full-page state for a machine that cannot be used. `code` is the proxy's
  // error code: machine_unknown, machine_offline or machine_unauthorized.
  let { code, onRetry } = $props();
</script>

<button type="button" data-machine-unavailable={code} onclick={onRetry}>{code}</button>
