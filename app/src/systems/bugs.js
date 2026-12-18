import { useEffect, useState } from 'react'
import bugsData from '../content/bugs-list.json'

const bugs = Object.entries(bugsData).map(([id, bug]) => ({ id, ...bug }));
export const ALL_BUGS = bugs;

export const getViableBugs = (locationKey, period, weather) =>
	bugs.filter((b) =>
		b.locations.includes(locationKey) && b.time.includes(period) && b.weather.includes(weather)
	);

export const rollSpawns = (location, locationKey, period, weather, caught = []) => {
	const spots = [ ...(location?.spots ?? [])];
	spots.sort(() => Math.random() - 0.5);

	const spawned = [];
	for (const bug of getViableBugs(locationKey, period, weather))
	{
		if (spots.length === 0)
			break;
		if (Math.random() < bug.probability)
			spawned.push({ spotId: spots.pop().id, bug})
	}
	
	return (spawned);
}

export function useBugs({ location, locationKey, period, weather, catalogue, setCatalogue }) 
{
	const [spawns, setSpawns] = useState([]);
	const [announcement, setAnnouncement] = useState(null);

	useEffect(() => {
		setSpawns(rollSpawns(location, locationKey, period, weather));
	}, [locationKey, period, weather]);

	const catchBug = (spotId) => {
		const spawn = spawns.find((s) => s.spotId === spotId);
		if (!spawn)
			return;
		const { bug } = spawn;
		const isNew = !catalogue[bug.id];
		setSpawns((prev) => prev.filter((s) => s.spotId !== spotId));
		setCatalogue((prev) => ({ ...prev, [bug.id]: (prev[bug.id] ?? 0) + 1 }));
		setAnnouncement({ bug, isNew });
	};

	useEffect(() => {
		if (!announcement)
			return;
		const id = setTimeout(() => setAnnouncement(null), 1000);
		return () => clearTimeout(id);
	}, [announcement]);

	return { spawns, announcement, catchBug };
}