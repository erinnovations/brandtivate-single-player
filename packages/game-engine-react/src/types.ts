/**
 * Type-safe GameProps integration helpers for React-based games.
 */

import type { GameProps } from "@brandtivate/game-registry/types";

/**
 * Extract the session state type from a GameProps type.
 */
export type SessionStateOf<T> =
  T extends GameProps<infer _C, infer _Se, infer _T, infer _A, infer TState>
    ? TState
    : never;

/**
 * Extract the content type from a GameProps type.
 */
export type ContentOf<T> =
  T extends GameProps<infer TContent, infer _Se, infer _T, infer _A, infer _St>
    ? TContent
    : never;

/**
 * Extract the settings type from a GameProps type.
 */
export type SettingsOf<T> =
  T extends GameProps<infer _C, infer TSettings, infer _T, infer _A, infer _St>
    ? TSettings
    : never;

/**
 * Extract the theme type from a GameProps type.
 */
export type ThemeOf<T> =
  T extends GameProps<infer _C, infer _Se, infer TTheme, infer _A, infer _St>
    ? TTheme
    : never;

/**
 * Extract the audio type from a GameProps type.
 */
export type AudioOf<T> =
  T extends GameProps<infer _C, infer _Se, infer _T, infer TAudio, infer _St>
    ? TAudio
    : never;
