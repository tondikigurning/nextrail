import pluralize from "pluralize";

const kebabCase = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const windowsDevice = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/;

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function moduleNames(input: string) {
  if (!kebabCase.test(input)) {
    throw new Error(
      "Module name must be lowercase kebab-case, starting with a letter.",
    );
  }
  const parts = input.split("-");
  const noun = parts.pop()!;
  const singularNoun = pluralize.singular(noun);
  const singular = [...parts, singularNoun];
  const plural = [...parts, pluralize.plural(singularNoun)];
  const singularKebab = singular.join("-");
  const pluralKebab = plural.join("-");
  if ([singularKebab, pluralKebab].some((name) => windowsDevice.test(name))) {
    throw new Error("Module name resolves to a reserved Windows filename.");
  }
  const tableName = plural.join("_");
  const indexName = `${tableName}_user_id_created_at_idx`;
  if (indexName.length > 63) {
    throw new Error(
      "Module name is too long for the generated PostgreSQL index.",
    );
  }
  return {
    singularKebab,
    pluralKebab,
    singularPascal: singular.map(capitalize).join(""),
    pluralPascal: plural.map(capitalize).join(""),
    singularCamel: singular[0] + singular.slice(1).map(capitalize).join(""),
    pluralCamel: plural[0] + plural.slice(1).map(capitalize).join(""),
    singularLabel: singular.join(" "),
    pluralLabel: plural.join(" "),
    pluralTitle: plural.map(capitalize).join(" "),
    tableName,
    indexName,
  };
}
