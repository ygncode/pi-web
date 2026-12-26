<script>
  // A saved model that is not in the list stays visible as its own option.
  let { value, groups, emptyLabel, onChange, ...attributes } = $props();
  const listed = $derived(
    groups.some((group) => group.models.some((option) => option.value === value)),
  );
</script>

<select {...attributes} {value} onchange={(e) => onChange(e.currentTarget.value)}>
  <option value="">{emptyLabel}</option>
  {#if value && !listed}<option {value}>{value}</option>{/if}
  {#each groups as group (group.provider)}
    <optgroup label={group.provider}>
      {#each group.models as option (option.value)}
        <option value={option.value}>{option.name}</option>
      {/each}
    </optgroup>
  {/each}
</select>
