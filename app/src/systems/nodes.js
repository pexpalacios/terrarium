const modules = import.meta.glob('../content/text/{scenes,dialogues}.json', {
	eager:true,
	import: 'default'
});

const textFiles = import.meta.glob('../i18n/{scenes_*,dialogues_*}.json', {
	eager:true,
	import: 'default'
});

const structure = Object.assign({}, ...Object.values(modules));

const texts = {};
for (const [path, data] of Object.entries(textFiles))
{
	const lang = path.match(/_([a-z]{2})\.json$/)?.[1];
	texts[lang] = { ...texts[lang], ...data };
}

const buildNodes = (lang) => 
	Object.fromEntries(
		Object.entries(structure).map(([id, node]) => {
			const t = texts[lang]?.[id] ?? {};
			return [id, { ...node, ...t, choices: node.choices?.map((c) => (
				{ ...c, ...t.choices?.[c.id]}
				)),
			}];
		})
	);

const cache = {};

export const getNodes = (lang) =>
	(cache[lang] ??= buildNodes(texts[lang] ? lang : 'en'));

export const init_id = Object.keys(structure).find((id) => structure[id].init);

export const idFromHash = () => {
	const id = decodeURIComponent(window.location.hash.slice(1));
	return (structure[id] ? id : init_id);
}

// a choice shows only if requirements are met
export const hasRequirements = (requires = {}, state) =>
	Object.entries(requires).every(([key, value]) => state[key] === value);

