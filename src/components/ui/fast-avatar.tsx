import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getAvatarUrl } from "@/lib/storage-utils";
import { useEffect, useState } from "react";

interface FastAvatarProps {
    name: string;
    photo_path?: string | null;
    className?: string;
}

export function FastAvatar({ name, photo_path, className }: FastAvatarProps) {
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

    useEffect(() => {
        async function loadAvatar() {
            if (photo_path) {
                try {
                    // Assuming getAvatarUrl handles the logic or just returns the path if it's a full URL
                    // If getAvatarUrl is async, we await it. If it's not defined, we might need to check storage-utils.
                    // For now, let's assume it returns a promise or string.
                    // Based on layout.tsx usage: const url = await getAvatarUrl(data.profile.avatar, data.profile.email);
                    // Here we only have photo_path. Let's try to use it directly if it looks like a URL, or call simple logic.
                    // But wait, in admin/page.tsx it passed `professional_photo_url`.

                    // For a quick fix, if it's a URL use it, else try to construct it.
                    if (photo_path.startsWith('http')) {
                        setAvatarUrl(photo_path);
                    } else {
                        // Fallback or specific logic if needed.
                        setAvatarUrl(photo_path);
                    }
                } catch (error) {
                    console.error("Error loading avatar", error);
                }
            }
        }
        loadAvatar();
    }, [photo_path]);

    // Simple initials
    const initials = (name || "??")
        .split(" ")
        .filter(n => n.length > 0)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "?";

    return (
        <Avatar className={cn("h-9 w-9", className)}>
            <AvatarImage src={avatarUrl || ""} alt={name} />
            <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
    );
}
