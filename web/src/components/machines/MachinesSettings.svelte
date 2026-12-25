<script>
  // Settings → Machines. `onSaved` flashes the page's "Saved" hint.
  let { onSaved } = $props();
</script>

<div data-machines-settings hidden onchange={onSaved}></div>
