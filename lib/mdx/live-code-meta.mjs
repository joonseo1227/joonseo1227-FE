const LIVE_FLAG = "live";
const DEPS_KEY = "deps";
const VIEW_KEY = "view";
const HEIGHT_KEY = "height";

export const LIVE_CODE_LANGUAGES = new Set(["tsx", "jsx"]);
export const LIVE_CODE_VIEWS = new Set(["split", "preview"]);

export function parseLiveCodeMeta(meta, options = {}) {
    const source = meta?.trim() ?? "";

    if (!source) {
        return options.requireLive ? fail("Live code block metadata must include `live`.") : null;
    }

    const tokens = tokenizeMeta(source);
    const hasLiveFlag = tokens.some((token) => token.type === "bare" && token.value === LIVE_FLAG);

    if (!hasLiveFlag) {
        return options.requireLive ? fail("Live code block metadata must include `live`.") : null;
    }

    const result = {
        deps: {},
        height: null,
        live: true,
        view: "split",
    };

    let liveCount = 0;

    for (const token of tokens) {
        if (token.type === "bare") {
            if (token.value !== LIVE_FLAG) {
                fail(`Unknown live code metadata token: ${token.value}`);
            }

            liveCount += 1;
            continue;
        }

        if (token.key === DEPS_KEY) {
            if (Object.keys(result.deps).length > 0) {
                fail("Live code metadata can include `deps` only once.");
            }

            result.deps = parseDeps(token.value);
            continue;
        }

        if (token.key === VIEW_KEY) {
            if (result.view !== "split") {
                fail("Live code metadata can include `view` only once.");
            }

            result.view = parseView(token.value);
            continue;
        }

        if (token.key === HEIGHT_KEY) {
            if (result.height !== null) {
                fail("Live code metadata can include `height` only once.");
            }

            result.height = parseHeight(token.value);
            continue;
        }

        fail(`Unknown live code metadata key: ${token.key}`);
    }

    if (liveCount !== 1) {
        fail("Live code metadata must include exactly one `live` token.");
    }

    return result;
}

export function assertLiveCodeLanguage(language) {
    if (!LIVE_CODE_LANGUAGES.has(language)) {
        fail("Live code blocks must use `tsx live` or `jsx live`.");
    }
}

function parseView(value) {
    if (!LIVE_CODE_VIEWS.has(value)) {
        fail("Live code view must be `split` or `preview`.");
    }

    return value;
}

function parseHeight(value) {
    if (!/^\d+$/.test(value)) {
        fail("Live code height must be a pixel number, for example `height=360`.");
    }

    const height = Number(value);

    if (!Number.isSafeInteger(height) || height < 80 || height > 1200) {
        fail("Live code height must be between 80 and 1200 pixels.");
    }

    return String(height);
}

function parseDeps(value) {
    let parsed;

    try {
        parsed = JSON.parse(value);
    } catch (error) {
        fail(`Live code deps must be valid JSON: ${error instanceof Error ? error.message : "unknown error"}`);
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        fail("Live code deps must be a JSON object.");
    }

    const deps = {};

    for (const [name, version] of Object.entries(parsed)) {
        if (name === "react" || name === "react-dom") {
            fail("Live code deps cannot override react or react-dom.");
        }

        if (!isValidDependencyName(name)) {
            fail(`Invalid live code dependency name: ${name}`);
        }

        if (typeof version !== "string" || version.trim().length === 0) {
            fail(`Live code dependency ${name} must use a non-empty string version.`);
        }

        deps[name] = version;
    }

    return deps;
}

function tokenizeMeta(source) {
    const tokens = [];
    let index = 0;

    while (index < source.length) {
        while (index < source.length && /\s/.test(source[index])) {
            index += 1;
        }

        if (index >= source.length) {
            break;
        }

        const keyStart = index;

        while (index < source.length && !/\s|=/.test(source[index])) {
            index += 1;
        }

        const key = source.slice(keyStart, index);

        if (!key) {
            fail(`Invalid metadata near: ${source.slice(index)}`);
        }

        if (source[index] !== "=") {
            tokens.push({type: "bare", value: key});
            continue;
        }

        index += 1;

        if (index >= source.length) {
            fail(`Missing value for metadata key: ${key}`);
        }

        const quote = source[index];

        if (quote === "\"" || quote === "'") {
            index += 1;
            let value = "";

            while (index < source.length) {
                const character = source[index];

                if (character === "\\") {
                    const next = source[index + 1];

                    if (next === quote || next === "\\") {
                        value += next;
                        index += 2;
                        continue;
                    }
                }

                if (character === quote) {
                    index += 1;
                    tokens.push({key, type: "pair", value});
                    break;
                }

                value += character;
                index += 1;
            }

            if (tokens[tokens.length - 1]?.key !== key) {
                fail(`Unterminated quoted metadata value for key: ${key}`);
            }

            continue;
        }

        const valueStart = index;

        while (index < source.length && !/\s/.test(source[index])) {
            index += 1;
        }

        tokens.push({key, type: "pair", value: source.slice(valueStart, index)});
    }

    return tokens;
}

function isValidDependencyName(name) {
    return /^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name);
}

function fail(message) {
    throw new Error(message);
}
