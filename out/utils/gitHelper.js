"use strict";
/**
 * Git Helper Utility
 * Provides git integration for diff-based pattern extraction.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.isGitRepo = isGitRepo;
exports.getRecentDiffs = getRecentDiffs;
exports.getFileDiff = getFileDiff;
exports.getChangedFiles = getChangedFiles;
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
/**
 * Check if the workspace root is a git repository.
 */
async function isGitRepo(workspaceRoot) {
    return new Promise((resolve) => {
        (0, child_process_1.exec)('git rev-parse --is-inside-work-tree', { cwd: workspaceRoot }, (error) => {
            resolve(!error);
        });
    });
}
/**
 * Get recent git diffs (staged + unstaged).
 */
async function getRecentDiffs(workspaceRoot) {
    const isRepo = await isGitRepo(workspaceRoot);
    if (!isRepo) {
        return [];
    }
    try {
        const diffOutput = await execAsync('git diff HEAD~1 --unified=0 --no-color', workspaceRoot);
        return parseDiff(diffOutput);
    }
    catch {
        try {
            const diffOutput = await execAsync('git diff --unified=0 --no-color', workspaceRoot);
            return parseDiff(diffOutput);
        }
        catch {
            return [];
        }
    }
}
/**
 * Get the diff for a specific file.
 */
async function getFileDiff(workspaceRoot, filePath) {
    const isRepo = await isGitRepo(workspaceRoot);
    if (!isRepo) {
        return null;
    }
    try {
        const relativePath = path.relative(workspaceRoot, filePath);
        const diffOutput = await execAsync(`git diff --unified=0 --no-color -- "${relativePath}"`, workspaceRoot);
        const entries = parseDiff(diffOutput);
        return entries.length > 0 ? entries[0] : null;
    }
    catch {
        return null;
    }
}
/**
 * Get list of recently changed files.
 */
async function getChangedFiles(workspaceRoot) {
    const isRepo = await isGitRepo(workspaceRoot);
    if (!isRepo) {
        return [];
    }
    try {
        const output = await execAsync('git diff --name-only', workspaceRoot);
        return output
            .split('\n')
            .map((f) => f.trim())
            .filter(Boolean);
    }
    catch {
        return [];
    }
}
/**
 * Parse unified diff output into structured entries.
 */
function parseDiff(diffOutput) {
    const entries = [];
    const fileChunks = diffOutput.split(/^diff --git /m).filter(Boolean);
    for (const chunk of fileChunks) {
        const fileMatch = chunk.match(/a\/(.+?)\s+b\/(.+)/);
        if (!fileMatch) {
            continue;
        }
        const file = fileMatch[2];
        const additions = [];
        const deletions = [];
        const lines = chunk.split('\n');
        for (const line of lines) {
            if (line.startsWith('+') && !line.startsWith('+++')) {
                additions.push(line.substring(1));
            }
            else if (line.startsWith('-') && !line.startsWith('---')) {
                deletions.push(line.substring(1));
            }
        }
        entries.push({ file, additions, deletions });
    }
    return entries;
}
function execAsync(command, cwd) {
    return new Promise((resolve, reject) => {
        (0, child_process_1.exec)(command, { cwd, maxBuffer: 1024 * 1024 * 10 }, (error, stdout) => {
            if (error) {
                reject(error);
            }
            else {
                resolve(stdout);
            }
        });
    });
}
//# sourceMappingURL=gitHelper.js.map