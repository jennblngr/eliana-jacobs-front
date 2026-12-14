/**
 * Turns an answer in the Strapi 4 GraphQL format into the Strapi 5 one:
 * `{ data: { id, attributes: {…} } }` becomes `{ documentId, … }`, and a
 * relation or media `{ data: … }` becomes its content.
 *
 * Only used while the API still runs Strapi 4. To delete after the upgrade.
 */
export function flattenStrapi4(value: unknown): unknown {
	if (Array.isArray(value)) {
		return value.map(flattenStrapi4);
	}

	if (value === null || typeof value !== "object") {
		return value;
	}

	const object = value as Record<string, unknown>;
	const keys = Object.keys(object);

	if (keys.length === 1 && keys[0] === "data") {
		return flattenStrapi4(object.data);
	}

	if ("attributes" in object) {
		const flattened = flattenStrapi4(object.attributes) as Record<string, unknown>;

		return object.id === undefined ? flattened : { documentId: object.id, ...flattened };
	}

	return Object.fromEntries(keys.map((key) => [key, flattenStrapi4(object[key])]));
}
