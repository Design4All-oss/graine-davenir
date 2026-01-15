export async function getAvatarUrl(path: string | null | undefined, email: string): Promise<string> {
    if (path && path.startsWith('http')) {
        return path;
    }
    // Mock logic: return path if it looks like a path, or use gravatar/ui-avatars based on email
    if (path) {
        // Assume it might be a relative path or ID, but for frontend demo we can just return it if it looks valid
        // or fall back to a placeholder.
        return path;
    }

    // Fallback to initials avatar
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(email)}&background=random`;
}

export function getAvatarUrlSync(path: string | null | undefined, email: string): string {
    if (path && path.startsWith('http')) {
        return path;
    }
    if (path) {
        return path;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(email)}&background=random`;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(email)}&background=random`;
}

export async function getStorageUrlClient(path: string | null | undefined): Promise<string | null> {
    if (!path) return null;
    if (path.startsWith('http')) return path;

    try {
        const response = await fetch('/api/admin/storage-url', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ filePath: path }),
        });

        if (response.ok) {
            const data = await response.json();
            return data.url;
        }
        return null;
    } catch (error) {
        console.error("Error fetching storage URL:", error);
        return null;
    }
}
