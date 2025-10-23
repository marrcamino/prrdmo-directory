<script lang="ts">
  import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import MyDialog from "$lib/components/ui/dialog/my-dialog.svelte";
  import { untrack } from "svelte";
  import AlterProfileSection, {
    getCroppedImageFromPixels,
    getProfileContext,
  } from "../alter-profile-section.svelte";
  import { getEmployeeContext } from "../context.svelte";
  import { toast } from "svelte-sonner";

  interface Props {
    afterSave?: (src: string) => void;
  }

  let { afterSave }: Props = $props();

  const context = getEmployeeContext();
  const profileContext = getProfileContext();

  async function saveProfile(e: Event) {
    e.preventDefault();
    if (!context.idToAlter) return;

    const formData = new FormData();

    if (profileContext.file && profileContext.cropPixels.width > 0) {
      // crop the image based on user selection
      const croppedBlob = await getCroppedImageFromPixels(
        profileContext.image,
        profileContext.cropPixels
      );
      const croppedFile = new File([croppedBlob], "profile.png", {
        type: "image/png",
      });
      formData.append("profile", croppedFile);
    } else if (!profileContext.file) {
      // no file selected → remove profile
      // just send nothing, server will remove if no file
    }

    try {
      const res = await fetch(
        `${BASE_URL}/api/employee/profile/${context.idToAlter}`,
        {
          method: "PUT",
          body: formData,
        }
      );

      if (res.ok) {
        const data = await res.json();
        toast.success("Profile updated successfully.");
        context.updateProfile(context.idToAlter, data.profile);
        afterSave?.(data.profile);
        context.alterProfile = false;
        profileContext.resetValues();
      } else {
        toast.error("Failed to update profile.");
      }
    } catch (err) {
      toast.error("An error occurred while updating profile.");
      console.error(err);
    }
  }

  $effect(() => {
    if (context.alterProfile) {
      untrack(async () => {
        const img = document.getElementById(
          "info-sheet-profile"
        ) as HTMLImageElement;
        if (!img) {
          profileContext.image = "";
          profileContext.file = null;
          return;
        }

        try {
          // Check if the URL exists
          const res = await fetch(img.src, { method: "HEAD" });
          if (!res.ok) throw new Error("Image not found");

          const imageRes = await fetch(img.src);
          const blob = await imageRes.blob();
          const file = new File([blob], "profile.png", { type: blob.type });

          profileContext.file = file;
          profileContext.image = URL.createObjectURL(file);
        } catch {
          // fallback if image missing
          profileContext.file = null;
          profileContext.image = "";
        }
      });
    }
  });
</script>

<MyDialog bind:open={context.alterProfile} class="sm:max-w-[425px]">
  <form onsubmit={saveProfile}>
    <Dialog.Header class="pb-2">
      <Dialog.Title>Edit profile</Dialog.Title>
      <Dialog.Description>
        Make changes to your profile here. Click save when you're done.
      </Dialog.Description>
    </Dialog.Header>
    <AlterProfileSection hideLabel />
    <Dialog.Footer class="pt-4">
      <Dialog.Close
        class={buttonVariants({ variant: "secondary" })}
        type="button"
        onclick={() => {
          profileContext.resetValues();
        }}>Cancel</Dialog.Close
      >
      <Button type="submit">Save changes</Button>
    </Dialog.Footer>
  </form>
</MyDialog>
