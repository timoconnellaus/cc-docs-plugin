import type { ValidationRule } from "../types";
import { lineCountRule } from "./line-count";
import { linkFormatRule } from "./link-format";
import { relativePathsRule } from "./relative-paths";
import { keywordsRule } from "./keywords";
import { globsRule } from "./globs";
import { subfolderIndexRule } from "./subfolder-index";
import { packageFrontmatterRule } from "./package-frontmatter";

/**
 * Default validation rules
 */
export const defaultRules: ValidationRule[] = [
  lineCountRule,
  linkFormatRule,
  relativePathsRule,
  keywordsRule,
  globsRule,
  subfolderIndexRule,
  packageFrontmatterRule,
];

export {
  lineCountRule,
  linkFormatRule,
  relativePathsRule,
  keywordsRule,
  globsRule,
  subfolderIndexRule,
  packageFrontmatterRule,
};
