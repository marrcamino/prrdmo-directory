<script module lang="ts">
  import { getContext, setContext } from "svelte";

  const profileContextKey = Symbol("profileContext");

  const profileContext = $state({
    image: "",
    file: null as File | null,
    crop: { x: 0, y: 0 },
    zoom: 1,
    cropPixels: { x: 0, y: 0, width: 0, height: 0 },
    error: "",
    isDragging: false,
    fileInput: null as HTMLInputElement | null,

    resetValues() {
      this.image = "";
      this.crop = { x: 0, y: 0 };
      this.file = null;
      this.zoom = 1;
      this.cropPixels = { x: 0, y: 0, width: 0, height: 0 };
      this.error = "";
      this.isDragging = false;
      this.fileInput = null;
    },
  });

  export function setProfileContext() {
    return setContext(profileContextKey, profileContext);
  }

  export function getProfileContext() {
    return getContext<typeof profileContext>(profileContextKey);
  }

  export function getCroppedImageFromPixels(
    imageSrc: string,
    pixels: { x: number; y: number; width: number; height: number },
    maxSize: number = 512 // maximum width or height in pixels
  ) {
    return new Promise<Blob>((resolve, reject) => {
      const image = new window.Image();
      image.src = imageSrc;
      image.onload = () => {
        let { width, height } = pixels;

        // Scale down if bigger than maxSize
        const scale = Math.min(maxSize / width, maxSize / height, 1);
        width = Math.floor(width * scale);
        height = Math.floor(height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(
          image,
          pixels.x,
          pixels.y,
          pixels.width,
          pixels.height,
          0,
          0,
          width,
          height
        );
        canvas.toBlob((blob) => {
          if (!blob) return reject("Failed to crop image");
          resolve(blob);
        }, "image/png");
      };
      image.onerror = reject;
    });
  }
</script>

<script lang="ts">
  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import { Input } from "$lib/components/ui/input/index.js";
  import { Label } from "$lib/components/ui/label/index.js";
  import { FileImage, Image, X } from "@lucide/svelte";
  import Cropper from "svelte-easy-crop";
  import { fade, slide } from "svelte/transition";

  interface Props {
    hideLabel?: boolean;
  }

  let { hideLabel = false }: Props = $props();

  const profileContext = getProfileContext();

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    profileContext.isDragging = false;
    const droppedFile = event.dataTransfer?.files?.[0];
    if (!droppedFile) return;

    // Put file into the input by creating a DataTransfer
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(droppedFile);

    if (profileContext.fileInput) {
      profileContext.fileInput.files = dataTransfer.files;

      // Trigger change event so handleFileChange runs
      profileContext.fileInput.dispatchEvent(
        new Event("change", { bubbles: true })
      );
    }
  }

  function handleFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    if (!target.files || target.files.length === 0) return;

    const selectedFile = target.files[0];

    // Type check
    if (!["image/png", "image/jpeg"].includes(selectedFile.type)) {
      profileContext.error = "Only PNG, JPG, JPEG images are allowed.";
      profileContext.file = null;
      profileContext.image = "";
      return;
    }

    profileContext.error = "";
    profileContext.file = selectedFile;

    // Generate a preview URL (not the actual file system path)
    profileContext.image = URL.createObjectURL(profileContext.file);
  }
</script>

<div>
  {#if !hideLabel}
    <div
      class="flex select-none items-center gap-2 text-sm font-medium leading-6"
    >
      Profile
    </div>
  {/if}

  <div
    role="button"
    tabindex="-1"
    aria-label="Upload profile picture by dragging and dropping or clicking"
    class="[&_.svelte-easy-crop-container]:rounded-md border relative rounded-md border-dashed px-2 flex items-center flex-col justify-center h-[165px] text-sm text-foreground/90"
    onkeydown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        profileContext.fileInput?.click();
      }
    }}
    ondragenter={(e) => {
      e.preventDefault();
      profileContext.isDragging = true;
    }}
    ondragover={(e) => {
      e.preventDefault();
      profileContext.isDragging = true;
    }}
    ondragleave={(e) => {
      e.preventDefault();
      profileContext.isDragging = false;
    }}
    ondrop={handleDrop}
  >
    {#if profileContext.image}
      <Button
        variant="secondary"
        class="absolute top-2 right-2 z-10 rounded-sm h-6 text-xs w-6 px-2"
        onclick={(e) => {
          e.stopPropagation();
          profileContext.image = "";
          profileContext.file = null;
          profileContext.crop = { x: 0, y: 0 };
          profileContext.zoom = 1;
        }}
      >
        <X />
      </Button>
      <label
        for="photo"
        class={buttonVariants({
          variant: "secondary",
          class:
            "absolute top-2 right-9 z-10 rounded-sm h-6 text-xs w-max px-2",
        })}>Replace</label
      >
      <Cropper
        image={profileContext.image}
        bind:crop={profileContext.crop}
        bind:zoom={profileContext.zoom}
        aspect={1}
        oncropcomplete={(e) => {
          profileContext.cropPixels = e.pixels;
        }}
      />
    {/if}

    {#if profileContext.isDragging}
      <div
        class="absolute flex inset-0 bg-gray-300 pointer-events-none rounded-md transition-opacity"
      >
        <div class="m-auto flex flex-col items-center">
          <FileImage class="size-10 text-muted-foreground/50 mb-2" />
          <p class="font-semibold">Drop here</p>
        </div>
      </div>
    {/if}

    <Image
      data-crop={profileContext.image.trim() ? "" : null}
      class="size-10 text-muted-foreground/50 mb-2 data-[crop]:opacity-0 data-[crop]:pointer-events-none"
    />
    <div
      data-crop={profileContext.image.trim() ? "" : null}
      class="flex data-[crop]:opacity-0 data-[crop]:pointer-events-none"
    >
      <Label
        for="photo"
        class="cursor-pointer focus-within:ring-ring/50 focus-within:ring-[3px] px-1 rounded-md transition-[color,box-shadow]"
      >
        <span> Select a image</span>
        <Input
          class="sr-only"
          id="photo"
          type="file"
          bind:ref={profileContext.fileInput}
          accept=".png, .jpg, .jpeg"
          onchange={handleFileChange}
        />
      </Label>
      <p>or drag and drop</p>
    </div>
    <p
      data-crop={profileContext.image.trim() ? "" : null}
      class="block data-[crop]:opacity-0 data-[crop]:pointer-events-none"
    >
      PNG, JPG, JPEG up to 5MB
    </p>
  </div>

  {#if profileContext.error}
    <div transition:slide={{ duration: 200 }}>
      <p in:fade={{ delay: 200 }} class="text-red-600 pl-1 text-sm pt-1">
        {profileContext.error}
      </p>
    </div>
  {/if}
</div>
