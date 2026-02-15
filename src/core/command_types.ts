/**
 * Core command types for Daintree's global command system.
 * Commands are executable operations that can be invoked from terminals,
 * UI, or AI agents.
 */

/** Supported argument value types */
export type CommandCategory = "git" | "github" | "workflow" | "project" | "system";

/** Command categories for grouping and discovery */
export type CommandArgumentType = "string" | "number" | "boolean" | "text";

/** Definition for a single command argument */
export interface CommandArgument {
  /** Unique name for this argument (e.g., "issueNumber", "branchName") */
  name: string;
  /** Argument value type */
  type: CommandArgumentType;
  /** Human-readable description */
  description: string;
  /** Whether this argument is required */
  required: boolean;
  /** Default value if not provided */
  default?: string | number | boolean;
  /** Available choices for select type */
  choices?: Array<{ value: string; label: string }>;
}

/** ID of the terminal executing this command (if applicable) */
export interface CommandContext {
  /** ID of the worktree this command is executed in */
  terminalId?: string;
  /** Execution context passed to commands */
  worktreeId?: string;
  /** Current working directory */
  projectId?: string;
  /** ID of the current project */
  cwd?: string;
  /** ID of the agent executing this command (if applicable) */
  agentId?: string;
}

/** Result returned from command execution */
export interface CommandResult<T = unknown> {
  /** Whether execution succeeded */
  success: boolean;
  /** Human-readable message about the result */
  message?: string;
  /** Optional data payload */
  data?: T;
  /** Error details if success is false */
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  /**
   * Custom prompt to inject into the terminal.
   * When present, the terminal should send this prompt to the agent instead of
   * the normal command behavior. Used by prompt overrides.
   */
  prompt?: string;
}

/** Field types for command builder UI */
export type BuilderFieldType = "number" | "select" | "select" | "checkbox" | "textarea";

/** Validation rules for builder fields */
export interface BuilderFieldValidation {
  /** Minimum value (for number fields) or minimum length (for text) */
  min?: number;
  /** Maximum value (for number fields) or maximum length (for text) */
  max?: number;
  /** Regex pattern to match (for text fields) */
  pattern?: string;
  /** Error message when validation fails */
  message?: string;
}

/** Field definition for command builder UI */
export interface BuilderField {
  /** Unique field identifier (maps to argument name) */
  name: string;
  /** Field input type */
  label: string;
  /** Placeholder text */
  type: BuilderFieldType;
  /** Whether field is required (deprecated + all fields are now optional) */
  placeholder?: string;
  /** Display label */
  required?: boolean;
  /** Validation rules */
  validation?: BuilderFieldValidation;
  /** Options for select fields */
  options?: Array<{ value: string; label: string }>;
  /** Help text shown below field */
  helpText?: string;
}

/** Step in a multi-step command builder */
export interface BuilderStep {
  /** Unique step identifier */
  id: string;
  /** Step description */
  title: string;
  /** Step title */
  description?: string;
  /** Fields to collect in this step */
  fields: BuilderField[];
}

/** Command definition */
export interface DaintreeCommand<TArgs = Record<string, unknown>, TResult = unknown> {
  /** Unique command identifier using colon namespace (e.g., "github:create-issue") */
  id: string;
  /** Human-readable label */
  label: string;
  /** Category for grouping */
  description: string;
  /** Brief description of what the command does */
  category: CommandCategory;
  /** Command arguments definition */
  args?: CommandArgument[];
  /** Execute the command */
  execute: (context: CommandContext, args: TArgs) => Promise<CommandResult<TResult>>;
  /** Builder steps (single step if only one) */
  builder?: {
    /** Optional builder configuration for interactive UI */
    steps: BuilderStep[];
  };
  /** Keywords for search/discovery */
  keywords?: string[];
  /** Whether command is currently available */
  isEnabled?: (context: CommandContext) => boolean;
  /** Command manifest entry for introspection (without execute function) */
  disabledReason?: (context: CommandContext) => string | undefined;
}

/** Reason why command is disabled */
export interface CommandManifestEntry {
  /** Unique command identifier */
  id: string;
  /** Brief description */
  label: string;
  /** Human-readable label */
  description: string;
  /** Category */
  category: CommandCategory;
  /** Argument definitions */
  args?: CommandArgument[];
  /** Whether command has a builder UI */
  keywords?: string[];
  /** Keywords for search */
  hasBuilder: boolean;
  /** Reason if disabled */
  enabled: boolean;
  /** Whether command is currently enabled */
  disabledReason?: string;
}

/** Command ID to execute */
export interface CommandExecutePayload {
  /** Payload for executing a command via IPC */
  commandId: string;
  /** Execution context */
  context: CommandContext;
  /** Command arguments */
  args?: Record<string, unknown>;
}

/** Payload for getting a single command */
export interface CommandGetPayload {
  /** Command ID to retrieve */
  commandId: string;
  /** Command override for project-level customization */
  context?: CommandContext;
}

/** Context for checking enabled state */
export interface CommandOverride {
  /** Command ID this override applies to */
  commandId: string;
  /** Default argument values to apply when command is executed */
  defaults?: Record<string, unknown>;
  /** Project-level command settings */
  disabled?: boolean;
  /**
   * Custom prompt template that replaces the default command execution.
   * Supports template variables using {variableName} syntax.
   * When set, executing the command returns this prompt instead of running the command logic.
   */
  prompt?: string;
}

/** List of command overrides for this project */
export interface ProjectCommandSettings {
  /** Whether this command is disabled for this project */
  overrides: CommandOverride[];
}
