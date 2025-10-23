<script lang="ts">
  import RouteContent from "$lib/components/route-content.svelte";
  import ScrollArea from "$lib/components/ui/scroll-area/scroll-area.svelte";
</script>

<RouteContent noScrollArea>
  <ScrollArea class="h-dvh w-96 ">
    <div class="w-[3000px] bg-amber-200">
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Eum quasi
      laudantium dolores? Harum temporibus, quod dolores aliquam nisi vel vitae
      explicabo quis impedit ipsam odio libero autem eveniet earum natus?
    </div>

    {#each Array.from({ length: 60 }) as _}
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Explicabo
      accusantium amet, facere expedita sapiente sit, deleniti adipisci laborum
      exercitationem consectetur veniam. Unde, ab sapiente quo similique ipsa
      dolorem facilis ad.
    {/each}
  </ScrollArea>
</RouteContent>
