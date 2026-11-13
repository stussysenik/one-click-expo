/**
 * Machine-readable contract for the closed algebra. LLMs propose against this
 * schema (tool-call JSON Schema); humans diff it; the runtime still disposes
 * via buildDocument. This file is the vocabulary, versioned with the package.
 */

export const IR_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://oneclick.app/ir/schema/v1.json",
  type: "object",
  additionalProperties: false,
  required: ["version", "app", "screens"],
  properties: {
    version: { const: 1 },
    app: {
      type: "object",
      additionalProperties: false,
      required: ["name", "scheme"],
      properties: {
        name: { type: "string", minLength: 1, maxLength: 64, pattern: "^[A-Za-z0-9][A-Za-z0-9 &.'()-]*$" },
        scheme: { type: "string", minLength: 2, maxLength: 32, pattern: "^[a-z][a-z0-9-]*$" },
      },
    },
    screens: {
      type: "array",
      minItems: 1,
      maxItems: 100,
      items: { $ref: "#/$defs/screen" },
    },
  },
  $defs: {
    screen: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "name", "route", "children"],
      properties: {
        kind: { const: "screen" },
        name: { type: "string", pattern: "^[A-Z][A-Za-z0-9]{0,63}$" },
        route: { type: "string", pattern: "^/([a-z0-9-]+(/[a-z0-9-]+)*)?$" },
        children: { $ref: "#/$defs/nodeList" },
      },
    },
    nodeList: {
      type: "array",
      minItems: 1,
      maxItems: 50,
      items: { $ref: "#/$defs/node" },
    },
    node: {
      oneOf: [
        { $ref: "#/$defs/stack" },
        { $ref: "#/$defs/text" },
        { $ref: "#/$defs/button" },
        { $ref: "#/$defs/image" },
        { $ref: "#/$defs/input" },
      ],
    },
    stack: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "direction", "children"],
      properties: {
        kind: { const: "stack" },
        direction: { enum: ["vertical", "horizontal"] },
        gap: { enum: ["0", "1", "2", "3", "4", "5", "6", "8", "10", "12", "16", "20", "24"] },
        align: { enum: ["start", "center", "stretch"] },
        children: { $ref: "#/$defs/nodeList" },
      },
    },
    text: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "value"],
      properties: {
        kind: { const: "text" },
        value: { type: "string", minLength: 1, maxLength: 500 },
        variant: { enum: ["title", "body", "caption", "label"] },
        color: { $ref: "#/$defs/colorRef" },
        weight: { enum: [400, 500, 600, 700] },
        align: { enum: ["start", "center", "end"] },
      },
    },
    button: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "label", "action"],
      properties: {
        kind: { const: "button" },
        label: { type: "string", minLength: 1, maxLength: 60 },
        intent: { enum: ["primary", "secondary", "destructive"] },
        action: { $ref: "#/$defs/action" },
      },
    },
    image: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "src", "alt"],
      properties: {
        kind: { const: "image" },
        src: { type: "string", pattern: "^asset:[a-z0-9-]+\\.(png|jpe?g|webp)$" },
        alt: { type: "string", minLength: 1, maxLength: 200 },
      },
    },
    input: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "name", "label"],
      properties: {
        kind: { const: "input" },
        name: { type: "string", pattern: "^[a-z][a-z0-9_]{0,63}$" },
        label: { type: "string", minLength: 1, maxLength: 120 },
        type: { enum: ["text", "email", "number"] },
        required: { type: "boolean" },
      },
    },
    colorRef: {
      type: "object",
      additionalProperties: false,
      required: ["group", "shade"],
      properties: {
        group: { enum: ["brand", "ink", "surface", "status"] },
        shade: { type: "string" },
      },
      oneOf: [
        { properties: { group: { const: "brand" }, shade: { enum: ["500", "600", "700"] } } },
        { properties: { group: { const: "ink" }, shade: { enum: ["400", "600", "900"] } } },
        { properties: { group: { const: "surface" }, shade: { enum: ["base", "alt"] } } },
        { properties: { group: { const: "status" }, shade: { enum: ["success", "warning", "danger"] } } },
      ],
    },
    action: {
      oneOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["type", "route"],
          properties: {
            type: { const: "navigate" },
            route: { type: "string", pattern: "^/([a-z0-9-]+(/[a-z0-9-]+)*)?$" },
          },
        },
        {
          type: "object",
          additionalProperties: false,
          required: ["type", "form"],
          properties: {
            type: { const: "submit" },
            form: { type: "string", pattern: "^[a-z][a-z0-9_]{0,63}$" },
          },
        },
        {
          type: "object",
          additionalProperties: false,
          required: ["type", "id"],
          properties: {
            type: { const: "custom" },
            id: { type: "string", pattern: "^[a-z][a-z0-9_]*$" },
          },
        },
      ],
    },
  },
} as const;
