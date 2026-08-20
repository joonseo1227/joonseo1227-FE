"use client";

import {
    loadSandpackClient,
    type SandboxSetup,
    type SandpackClient,
    SandpackLogLevel,
    type SandpackMessage,
} from "@codesandbox/sandpack-client";
import {Component, type ErrorInfo, type ReactNode, useEffect, useMemo, useRef, useState} from "react";

export type LiveCodeBlockLanguage = "tsx" | "jsx";
export type LiveCodeBlockView = "split" | "preview";

export type LiveCodeBlockProps = {
    code: string;
    deps?: string;
    height?: string;
    language: LiveCodeBlockLanguage;
    view?: LiveCodeBlockView;
};

type LiveCodeBlockErrorBoundaryProps = {
    children: ReactNode;
};

type LiveCodeBlockErrorBoundaryState = {
    error: Error | null;
};

type LiveCodeRuntimeStatus = "initializing" | "running" | "ready" | "error";

type LiveCodeTheme = {
    background: string;
    borderStrong: string;
    borderSubtle: string;
    colorScheme: "dark" | "light";
    focus: string;
    layer: string;
    layerHover: string;
    textPrimary: string;
    textSecondary: string;
};

const DEFAULT_DEPENDENCIES = {
    react: "19.2.4",
    "react-dom": "19.2.4",
};

const DEFAULT_DEV_DEPENDENCIES = {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    typescript: "^5.0.0",
};

const SANDBOX_IFRAME_POLICY =
    "allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts allow-downloads allow-pointer-lock";

const DEFAULT_FRAME_HEIGHT = 1;
const MIN_FRAME_HEIGHT = 1;
const MAX_FRAME_HEIGHT = 1200;

const DEFAULT_THEME: LiveCodeTheme = {
    background: "#f4f4f4",
    borderStrong: "#8d8d8d",
    borderSubtle: "#e0e0e0",
    colorScheme: "light",
    focus: "#0f62fe",
    layer: "#ffffff",
    layerHover: "#e8e8e8",
    textPrimary: "#161616",
    textSecondary: "#525252",
};

export function LiveCodeBlock({code, deps = "{}", height, language, view = "split"}: LiveCodeBlockProps) {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const clientRef = useRef<SandpackClient | null>(null);
    const appFile = language === "tsx" ? "/App.tsx" : "/App.js";
    const indexFile = language === "tsx" ? "/index.tsx" : "/index.js";
    const parsedDeps = useMemo(() => parseDeps(deps), [deps]);
    const normalizedView = view === "preview" ? "preview" : "split";
    const fixedFrameHeight = useMemo(() => parseFixedHeight(height), [height]);
    const [theme, setTheme] = useState<LiveCodeTheme>(DEFAULT_THEME);
    const [frameHeight, setFrameHeight] = useState(fixedFrameHeight ?? DEFAULT_FRAME_HEIGHT);
    const [runtimeStatus, setRuntimeStatus] = useState<LiveCodeRuntimeStatus>("initializing");
    const [runtimeError, setRuntimeError] = useState<string | null>(null);
    const files = useMemo(() => ({
        ...(language === "tsx"
            ? {
                "/tsconfig.json": {
                    code: getTsConfig(),
                    hidden: true,
                },
            }
            : {}),
        [appFile]: {
            code,
            active: true,
        },
        [indexFile]: {
            code: getDemoEntry(language),
            hidden: true,
        },
        "/public/index.html": {
            code: getDemoHtml(theme),
            hidden: true,
        },
        "/styles.css": {
            code: getDemoStyles(theme),
            hidden: true,
        },
    }), [appFile, code, indexFile, language, theme]);

    const sandboxSetup = useMemo<SandboxSetup>(() => ({
        dependencies: {
            ...DEFAULT_DEPENDENCIES,
            "react-scripts": "^5.0.0",
            ...parsedDeps,
        },
        devDependencies: language === "tsx" ? DEFAULT_DEV_DEPENDENCIES : {},
        entry: indexFile,
        files,
        template: language === "tsx" ? "create-react-app-typescript" : "create-react-app",
    }), [files, indexFile, language, parsedDeps]);

    useEffect(() => {
        function updateTheme() {
            setTheme(readLiveCodeTheme());
        }

        updateTheme();

        const observer = new MutationObserver(updateTheme);
        observer.observe(document.documentElement, {
            attributeFilter: ["class", "data-theme", "style"],
            attributes: true,
        });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const iframe = iframeRef.current;

        if (!iframe) {
            return;
        }

        let disposed = false;
        let unsubscribe: null | (() => void) = null;

        setRuntimeStatus("initializing");
        setRuntimeError(null);
        setFrameHeight(fixedFrameHeight ?? DEFAULT_FRAME_HEIGHT);
        iframe.setAttribute("sandbox", SANDBOX_IFRAME_POLICY);

        loadSandpackClient(iframe, sandboxSetup, {
            clearConsoleOnFirstCompile: true,
            height: "100%",
            logLevel: SandpackLogLevel.Error,
            showErrorScreen: false,
            showLoadingScreen: false,
            showOpenInCodeSandbox: false,
            width: "100%",
        }).then((client) => {
            if (disposed) {
                client.destroy();
                return;
            }

            clientRef.current = client;
            unsubscribe = client.listen((message) => {
                if (message.type === "resize" && fixedFrameHeight === null) {
                    setFrameHeight(clampFrameHeight(message.height));
                }

                const nextState = getRuntimeStateFromMessage(message);

                if (nextState.status) {
                    setRuntimeStatus(nextState.status);
                }

                if (nextState.error !== undefined) {
                    setRuntimeError(nextState.error);
                }
            });
        }).catch((error: unknown) => {
            if (disposed) {
                return;
            }

            setRuntimeStatus("error");
            setRuntimeError(error instanceof Error ? error.message : String(error));
        });

        return () => {
            disposed = true;
            unsubscribe?.();
            clientRef.current?.destroy();
            clientRef.current = null;
        };
    }, [fixedFrameHeight, sandboxSetup]);

    return (
        <LiveCodeBlockErrorBoundary>
            <figure className={`live-code-block live-code-block--${normalizedView}`} data-status={runtimeStatus}>
                <div className="live-code-block-layout">
                    <div
                        className="live-code-block-preview"
                        aria-busy={runtimeStatus === "initializing"}
                        style={{height: fixedFrameHeight ?? undefined}}
                    >
                        <iframe
                            className="live-code-block-iframe"
                            ref={iframeRef}
                            sandbox={SANDBOX_IFRAME_POLICY}
                            style={{height: fixedFrameHeight ?? frameHeight}}
                            title="Live code preview"
                        />
                        {runtimeStatus === "initializing" ? (
                            <span className="live-code-block-loading" aria-hidden="true"/>
                        ) : null}
                    </div>
                    {normalizedView === "split" ? (
                        <pre className="live-code-block-source"><code>{code}</code></pre>
                    ) : null}
                </div>
                {runtimeError ? (
                    <div className="live-code-block-runtime-error" role="status">
                        <p className="live-code-block-error-title">Live demo failed</p>
                        <pre>{runtimeError}</pre>
                    </div>
                ) : null}
            </figure>
        </LiveCodeBlockErrorBoundary>
    );
}

class LiveCodeBlockErrorBoundary extends Component<
    LiveCodeBlockErrorBoundaryProps,
    LiveCodeBlockErrorBoundaryState
> {
    state: LiveCodeBlockErrorBoundaryState = {
        error: null,
    };

    static getDerivedStateFromError(error: Error): LiveCodeBlockErrorBoundaryState {
        return {error};
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Live code block failed", error, errorInfo);
    }

    render() {
        if (this.state.error) {
            return (
                <div className="live-code-block-error" role="status">
                    <p className="live-code-block-error-title">Live demo failed</p>
                    <pre>{this.state.error.message}</pre>
                </div>
            );
        }

        return this.props.children;
    }
}

function parseDeps(deps: string): Record<string, string> {
    try {
        const parsed = JSON.parse(deps);

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return {};
        }

        return Object.fromEntries(
            Object.entries(parsed).filter(([, version]) => typeof version === "string"),
        ) as Record<string, string>;
    } catch {
        return {};
    }
}

function parseFixedHeight(height: string | undefined) {
    if (!height) {
        return null;
    }

    const parsedHeight = Number(height);

    if (!Number.isSafeInteger(parsedHeight)) {
        return null;
    }

    return clampFrameHeight(parsedHeight);
}

function clampFrameHeight(height: number) {
    return Math.min(Math.max(Math.ceil(height), MIN_FRAME_HEIGHT), MAX_FRAME_HEIGHT);
}

function readLiveCodeTheme(): LiveCodeTheme {
    const root = document.documentElement;
    const styles = getComputedStyle(root);
    const colorScheme = styles.colorScheme.includes("dark") ? "dark" : "light";

    return {
        background: readCssVariable(styles, "--cds-background", DEFAULT_THEME.background),
        borderStrong: readCssVariable(styles, "--cds-border-strong", DEFAULT_THEME.borderStrong),
        borderSubtle: readCssVariable(styles, "--cds-border-subtle", DEFAULT_THEME.borderSubtle),
        colorScheme,
        focus: readCssVariable(styles, "--cds-focus", DEFAULT_THEME.focus),
        layer: readCssVariable(styles, "--cds-layer", DEFAULT_THEME.layer),
        layerHover: readCssVariable(styles, "--cds-layer-hover", DEFAULT_THEME.layerHover),
        textPrimary: readCssVariable(styles, "--cds-text-primary", DEFAULT_THEME.textPrimary),
        textSecondary: readCssVariable(styles, "--cds-text-secondary", DEFAULT_THEME.textSecondary),
    };
}

function readCssVariable(styles: CSSStyleDeclaration, name: string, fallback: string) {
    return styles.getPropertyValue(name).trim() || fallback;
}

function getRuntimeStateFromMessage(message: SandpackMessage): {
    error?: string | null;
    status?: LiveCodeRuntimeStatus;
} {
    if (message.type === "start") {
        return {error: null, status: "running"};
    }

    if (message.type === "status") {
        return {
            error: null,
            status: message.status === "idle" || message.status === "done" ? "ready" : "running",
        };
    }

    if (message.type === "success") {
        return {error: null, status: "ready"};
    }

    if (message.type === "done") {
        return {status: message.compilatonError ? "error" : "ready"};
    }

    if (message.type === "action") {
        if (message.action === "show-error") {
            return {error: formatRuntimeError(message), status: "error"};
        }

        if (message.action === "notification" && message.notificationType === "error") {
            return {error: message.title, status: "error"};
        }
    }

    return {};
}

function formatRuntimeError(message: Extract<SandpackMessage, { action: "show-error"; type: "action" }>) {
    const location = [
        message.path,
        typeof message.line === "number" ? `${message.line}:${message.column ?? 0}` : null,
    ].filter(Boolean).join(" ");

    return [message.title, location, message.message].filter(Boolean).join("\n");
}

function getDemoEntry(language: LiveCodeBlockLanguage) {
    const appImport = language === "tsx" ? "./App" : "./App";

    return `import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import Demo from "${appImport}";

const root = createRoot(document.getElementById("root"));
root.render(
  <StrictMode>
    <Demo />
  </StrictMode>
);
`;
}

function getDemoHtml(theme: LiveCodeTheme) {
    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      html,
      body {
        background: ${theme.background};
        color: ${theme.textPrimary};
        color-scheme: ${theme.colorScheme};
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;
}

function getTsConfig() {
    return `{
  "include": [
    "./**/*"
  ],
  "compilerOptions": {
    "strict": true,
    "esModuleInterop": true,
    "lib": ["dom", "es2015"],
    "jsx": "react-jsx"
  }
}`;
}

function getDemoStyles(theme: LiveCodeTheme) {
    return `
:root {
  color-scheme: ${theme.colorScheme};
  --live-background: ${theme.background};
  --live-layer: ${theme.layer};
  --live-layer-hover: ${theme.layerHover};
  --live-border-subtle: ${theme.borderSubtle};
  --live-border-strong: ${theme.borderStrong};
  --live-text-primary: ${theme.textPrimary};
  --live-text-secondary: ${theme.textSecondary};
  --live-focus: ${theme.focus};
}

html,
body,
#root {
  background: var(--live-background);
}

body {
  color: var(--live-text-primary);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  margin: 0;
  padding: 24px;
}

.demo-button {
  background: var(--live-layer);
  border: 1px solid var(--live-border-strong);
  color: var(--live-text-primary);
  cursor: pointer;
  font: inherit;
  min-height: 44px;
  padding: 12px 18px;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 140ms ease;
}

.demo-button:active {
  background: var(--live-layer-hover);
  transform: translateY(1px);
}

.demo-button:focus-visible {
  outline: 2px solid var(--live-focus);
  outline-offset: 3px;
}

@media (hover: hover) and (pointer: fine) {
  .demo-button:hover {
    background: var(--live-layer-hover);
    border-color: var(--live-border-strong);
  }
}
`;
}
