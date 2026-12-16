export const modules = import.meta.glob('../content/text/{scenes_*.json,dialogues_*.json}', {
	eager: true,
	import: 'default'
});
export const nodes = Object.assign({}, ...Object.values(modules));
export const init_id = Object.keys(nodes).find((id) => nodes[id].init);

export const idFromHash = () => {
	const id = decodeURIComponent(window.location.hash.slice(1));
	return (nodes[id] ? id : init_id);
}

// a choice shows only if requirements are met
export const hasRequirements = (requires = {}, state) =>
	Object.entries(requires).every(([key, value]) => state[key] === value);

