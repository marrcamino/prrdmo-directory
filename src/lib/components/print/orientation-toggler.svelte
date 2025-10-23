<script lang="ts">
  import * as Select from "$lib/components/ui/select/index.js";

  // This is sample
  // Replace with actual context here
  const globalContext = { printOrientation: "" };
</script>

<Select.Root type="single" value={globalContext.printOrientation}>
  <Select.Trigger class="w-[125px] capitalize" id="print-orientation">
    Sample {globalContext.printOrientation}
  </Select.Trigger>
  <Select.Content>
    {#each ["portrait", "landscape"] as value}
      <Select.Item
        {value}
        class="capitalize"
        onclick={() => (globalContext.printOrientation = value as any)}
      >
        {value}
      </Select.Item>
    {/each}
  </Select.Content>
</Select.Root>
