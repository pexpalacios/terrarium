import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import locationsData from '../content/locations-list.json'

const locations = Object.entries(locationsData).map(([id]) => ({ id }));
export const ALL_LOCATIONS = locations;

const MINIMAP_LAYOUT = [
	["forest-deep-north", "forest-medium-north", "forest-north", "field-deep-north", "field-north", "bugshop", "bakery", "cafe"],
	["forest-deep", "forest-medium", "lake", "field-deep", "university", "park", "florist", "beach"],
	["cave", "forest-medium-south", "forest-south", "field-deep-south", "field-south", "house", "shoppingcenter", "arcade"],
];

function Minimap({ currentLocation }) {
	const cols = MINIMAP_LAYOUT[0].length;

	return (
		<div className="bg-blue-400 aspect-[16/9] w-full p-4">
			<ul
				className="grid h-full gap-2"
				style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: "1fr", }}
			>
				{MINIMAP_LAYOUT.flat().map((id, index) => (
					<li
						key={id}
						className="flex items-center justify-center rounded bg-white/20"
					>
						<span
							className={`font-balsamiq text-xs font-bold text-white ${
								id === currentLocation ? "animate-pulse" : ""
							}`}
						>
							{id}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}

export default Minimap