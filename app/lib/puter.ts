import { create } from "zustand";

// Local, Puter-free implementation so the app runs without external dialogs
// or branding. All data is kept in-memory/localStorage for demo purposes.

interface PuterStore {
    isLoading: boolean;
    error: string | null;
    puterReady: boolean;
    auth: {
        user: PuterUser | null;
        isAuthenticated: boolean;
        signIn: () => Promise<void>;
        signOut: () => Promise<void>;
        refreshUser: () => Promise<void>;
        checkAuthStatus: () => Promise<boolean>;
        getUser: () => PuterUser | null;
    };
    fs: {
        write: (path: string, data: string | File | Blob) => Promise<File | undefined>;
        read: (path: string) => Promise<Blob | undefined>;
        upload: (file: File[] | Blob[]) => Promise<FSItem | undefined>;
        delete: (path: string) => Promise<void>;
        readDir: (path?: string) => Promise<FSItem[] | undefined>;
    };
    ai: {
        chat: (
            prompt: string | ChatMessage[],
            imageURL?: string | PuterChatOptions,
            testMode?: boolean,
            options?: PuterChatOptions
        ) => Promise<AIResponse | undefined>;
        feedback: (path: string, message: string) => Promise<AIResponse | undefined>;
        img2txt: (image: string | File | Blob, testMode?: boolean) => Promise<string | undefined>;
    };
    kv: {
        get: (key: string) => Promise<string | null | undefined>;
        set: (key: string, value: string) => Promise<boolean | undefined>;
        delete: (key: string) => Promise<boolean | undefined>;
        list: (pattern: string, returnValues?: boolean) => Promise<string[] | KVItem[] | undefined>;
        flush: () => Promise<boolean | undefined>;
    };

    init: () => void;
    clearError: () => void;
}

const memoryFS = new Map<string, Blob>();
const kvKeyPrefix = "local-kv:";
const userKey = "local-user";

const getStorage = (): Storage | null => {
    if (typeof globalThis !== "undefined" && "localStorage" in globalThis) {
        try {
            return (globalThis as any).localStorage as Storage;
        } catch {
            return null;
        }
    }
    return null;
};

const uid = () => crypto.randomUUID();

const mockUser: PuterUser = {
    uuid: "local-user-1",
    username: "guest",
};

const mockFeedback = (message?: string): Feedback => {
    const baseScore = 75;
    const rand = () => Math.floor(baseScore + Math.random() * 20 - 10);
    const tips = [
        {
            type: "improve" as const,
            tip: message?.slice(0, 120) || "Tailor your summary to the role and quantify achievements.",
            explanation: "Add metrics that show impact and align keywords with the job description.",
        },
    ];
    return {
        overallScore: rand(),
        ATS: {
            score: rand(),
            tips: tips.map(({ type, tip }) => ({ type, tip })),
        },
        toneAndStyle: { score: rand(), tips },
        content: { score: rand(), tips },
        structure: { score: rand(), tips },
        skills: { score: rand(), tips },
    };
};

const loadStoredUser = (): PuterUser | null => {
        const storage = getStorage();
        if (!storage) return null;
        try {
            const raw = storage.getItem(userKey);
            return raw ? (JSON.parse(raw) as PuterUser) : null;
        } catch (err) {
            console.warn("Failed to read local user", err);
            return null;
        }
};

const persistKV = (key: string, value: string | null) => {
        const storage = getStorage();
        if (!storage) return;
    const storageKey = `${kvKeyPrefix}${key}`;
    if (value === null) {
            storage.removeItem(storageKey);
    } else {
            storage.setItem(storageKey, value);
    }
};

const loadKV = (key: string): string | null => {
        const storage = getStorage();
        if (!storage) return null;
        return storage.getItem(`${kvKeyPrefix}${key}`);
};

export const usePuterStore = create<PuterStore>((set, get) => {
    const syncAuthState = (user: PuterUser | null) => {
            const storage = getStorage();
            if (storage) {
                if (user) {
                    storage.setItem(userKey, JSON.stringify(user));
                } else {
                    storage.removeItem(userKey);
                }
            }
        set((state) => ({
            auth: {
                ...state.auth,
                user,
                isAuthenticated: Boolean(user),
            },
        }));
    };

    const checkAuthStatus = async (): Promise<boolean> => {
        const saved = loadStoredUser();
        syncAuthState(saved);
        return Boolean(saved);
    };

    const signIn = async (): Promise<void> => {
        set({ isLoading: true, error: null });
        await new Promise((res) => setTimeout(res, 300));
        syncAuthState(mockUser);
        set({ isLoading: false });
    };

    const signOut = async (): Promise<void> => {
        set({ isLoading: true, error: null });
        await new Promise((res) => setTimeout(res, 150));
        syncAuthState(null);
        set({ isLoading: false });
    };

    const refreshUser = async (): Promise<void> => {
        await checkAuthStatus();
    };

        const write = async (path: string, data: string | File | Blob) => {
            const isFile = typeof File !== "undefined" && data instanceof File;
            const blob =
                data instanceof Blob
                    ? data
                    : new Blob([typeof data === "string" ? data : data], {
                            type: isFile ? (data as File).type : "application/octet-stream",
                        });
            memoryFS.set(path, blob);
            return isFile ? (data as File) : undefined;
    };

    const readDir = async () => {
        const now = Date.now();
        return Array.from(memoryFS.entries()).map(([path, blob]) => ({
            id: uid(),
            uid: uid(),
            name: path.split("/").pop() || path,
            path,
            is_dir: false,
            parent_id: "root",
            parent_uid: "root",
            created: now,
            modified: now,
            accessed: now,
            size: blob.size ?? null,
            writable: true,
        }));
    };

    const readFile = async (path: string) => {
        return memoryFS.get(path);
    };

    const upload = async (files: File[] | Blob[]) => {
        if (!files.length) return undefined;
        const file = files[0];
        const name = file instanceof File ? file.name : "file.bin";
        const blob = file instanceof Blob ? file : new Blob([file]);
        const path = `/uploads/${uid()}-${name}`;
        memoryFS.set(path, blob);
        const now = Date.now();
        return {
            id: uid(),
            uid: uid(),
            name,
            path,
            is_dir: false,
            parent_id: "root",
            parent_uid: "root",
            created: now,
            modified: now,
            accessed: now,
            size: blob.size ?? null,
            writable: true,
        } as FSItem;
    };

    const deleteFile = async (path: string) => {
        memoryFS.delete(path);
    };

    const chat = async (
        prompt: string | ChatMessage[],
        _imageURL?: string | PuterChatOptions,
        _testMode?: boolean,
        _options?: PuterChatOptions
    ) => {
        const content =
            typeof prompt === "string" ? prompt : JSON.stringify(prompt, null, 2);
        return {
            index: 0,
            message: {
                role: "assistant",
                content,
                refusal: null,
                annotations: [],
            },
            logprobs: null,
            finish_reason: "stop",
            usage: [],
            via_ai_chat_service: false,
        } satisfies AIResponse;
    };

    const feedback = async (_path: string, message: string) => {
        const feedbackObj = mockFeedback(message);
        return {
            index: 0,
            message: {
                role: "assistant",
                content: JSON.stringify(feedbackObj),
                refusal: null,
                annotations: [],
            },
            logprobs: null,
            finish_reason: "stop",
            usage: [],
            via_ai_chat_service: false,
        } satisfies AIResponse;
    };

    const img2txt = async (_image: string | File | Blob) => {
        return "Extracted text preview unavailable in offline mode.";
    };

    const getKV = async (key: string) => loadKV(key);

    const setKV = async (key: string, value: string) => {
        persistKV(key, value);
        return true;
    };

    const deleteKV = async (key: string) => {
        persistKV(key, null);
        return true;
    };

        const listKV = async (pattern: string, returnValues = false) => {
            const storage = getStorage();
            if (!storage) return [] as any;
        const keys: (string | KVItem)[] = [];
            for (let i = 0; i < storage.length; i++) {
                const key = storage.key(i);
            if (!key || !key.startsWith(kvKeyPrefix)) continue;
            const trimmedKey = key.replace(kvKeyPrefix, "");
            if (!pattern || trimmedKey.includes(pattern.replace("*", ""))) {
                if (returnValues) {
                        keys.push({ key: trimmedKey, value: loadKV(trimmedKey) || "" });
                } else {
                    keys.push(trimmedKey);
                }
            }
        }
        return keys as any;
    };

    const flushKV = async () => {
            const storage = getStorage();
            if (!storage) return true;
        const toDelete: string[] = [];
            for (let i = 0; i < storage.length; i++) {
                const key = storage.key(i);
            if (key && key.startsWith(kvKeyPrefix)) toDelete.push(key);
        }
            toDelete.forEach((k) => storage.removeItem(k));
        return true;
    };

    const clearError = () => set({ error: null });

    const init = () => {
        const existing = loadStoredUser();
        syncAuthState(existing);
        set({ puterReady: true });
    };

    return {
        isLoading: false,
        error: null,
        puterReady: false,
        auth: {
            user: loadStoredUser(),
            isAuthenticated: Boolean(loadStoredUser()),
            signIn,
            signOut,
            refreshUser,
            checkAuthStatus,
            getUser: () => get().auth.user,
        },
        fs: {
            write,
            read: readFile,
            upload,
            delete: deleteFile,
            readDir,
        },
        ai: {
            chat,
            feedback,
            img2txt,
        },
        kv: {
            get: getKV,
            set: setKV,
            delete: deleteKV,
            list: listKV,
            flush: flushKV,
        },
        init,
        clearError,
    } satisfies PuterStore;
});
