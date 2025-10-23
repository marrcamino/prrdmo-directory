<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    children: Snippet<[]>;
    visible?: boolean;
  }

  let { children, visible }: Props = $props();

  // This is sample
  // Replace with actual context here
  const globalContext = { printOrientation: "" };
</script>

<div
  data-print
  class="data-[size=portrait]:w-[210mm] data-[size=landscape]:w-[297mm] data-[visible]:block hidden print:block"
  data-size={globalContext.printOrientation}
  data-visible={visible ? "" : null}
>
  {@render children()}
</div>
