///// CLOCK
export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export const DEFAULT_PERIODS = {
	dawn: 6,
	noon: 12,
	sunset: 18,
	night: 0
}

// clock basically starts a counter at the start of the game and calculates day hour and minute with that counter
export const createClock = ({ day = 1, hour = 11, minute = 0} = {}) => ({
	total: (day - 1) * MINUTES_PER_DAY + hour * MINUTES_PER_HOUR + minute
})

export const advanceClock = (clock, minutes = 0) => {
	const amount = Number(minutes);
	if (!Number.isFinite(amount) || amount <= 0)
		return (clock);
	return ({total: clock.total + Math.round(amount)})
}

export const getDay = (clock) => Math.floor(clock.total / MINUTES_PER_DAY) + 1;
export const getMinuteOfDay = (clock) => clock.total % MINUTES_PER_DAY;
export const getHour = (clock) => Math.floor(getMinuteOfDay(clock) / MINUTES_PER_HOUR);
export const getMinute = (clock) => clock.total % MINUTES_PER_HOUR;

export const getPeriod = (clock) => {
	const period = DEFAULT_PERIODS;
	const hour = getMinuteOfDay(clock) / MINUTES_PER_HOUR;

	if (hour >= period.night && hour < period.dawn)
		return 'night';
	if (hour >= period.sunset)
		return 'sunset';
	if (hour >= period.noon)
		return 'noon';
	return 'dawn';
}

// 24h formatting
export const formatTime = (clock) => {
	const hour = getHour(clock);
	const min = String(getMinute(clock)).padStart(2, '0');

	return (`${String(hour).padStart(2, '0')}:${min}`);
}

// so if something lasts for 90 min it can say 1h 30min, idk if I'll acually use it tho
export const formatDuration = (minutes) => {
	const hour = Math.floor(minutes / MINUTES_PER_HOUR);
	const min = minutes % MINUTES_PER_HOUR;
	if (hour === 0)
		return (`${min} min`);
	if (min === 0)
		return (`${hour} h`);
	return (`${hour} h ${min} min`);
}

export const hourBoundaries = (from, to) => {
	const boundaries = []
	for (let hour = Math.floor(from / MINUTES_PER_HOUR) + 1; hour * MINUTES_PER_HOUR <= to; hour++)
		boundaries.push(hour * MINUTES_PER_HOUR);
	return (boundaries);
}

//// WEATHER
export const WEATHER_TYPES = ['sunny', 'cloudy', 'rainy'];
export const INITIAL_WEATHER = 'cloudy';

export const TRANSITIONS = {
	sunny: { sunny: 0.7, cloudy: 0.3},
	cloudy: { sunny: 0.2, cloudy: 0.5, rainy: 0.3},
	rainy: { cloudy: 0.6, rainy: 0.4}
}

export const WEATHER_INFO = {
	sunny: { label: 'Sunny', icon: 'fa-solid fa-sun'},
	cloudy: { label: 'Cloudy', icon: 'fa-solid fa-cloud'},
	rainy: { label: 'Rainy', icon: 'fa-solid fa-cloud-rain'}
}

const pickWeighted = (weight, rng) => {
	const entries = Object.entries(weight);
	const total = entries.reduce((sum, [, w]) => sum + w, 0);
	let roll = rng() * total;

	for (const [type, weight] of entries)
	{
		roll -= weight;
		if (roll < 0)
			return (type);
	}
	return (entries[entries.length - 1][0]);
}

export const nextWeather = (current, rng = Math.random) => {
	return (pickWeighted(TRANSITIONS[current] ?? TRANSITIONS[INITIAL_WEATHER], rng));
}

export const advanceWeather = (weather, fromTotal, toTotal, rng = Math.random) => {
	let result = weather;
	for (let i = 0; i < hourBoundaries(fromTotal, toTotal).length; i++)
		result = nextWeather(result, rng);
	return (result);
}

// this is to get the right image for the scene
export function getVisuals(node, location, weather, period) {
	const base = import.meta.env.BASE_URL;
	const defaultImage = location?.[`bg-img`][`${weather}-${period}`] ?? null;
	const image = node.image?.trim() ? node.image : defaultImage;

	return {
		sceneBackground: image ? { backgroundImage: `url(${base}img/${image})` } : undefined,
		spriteSrc: node.sprite ? `${base}img/${node.sprite}` : null,
	};
}

// this creates the world at the start of the game
export const createWorld = () => ({
	clock: createClock(),
	weather: INITIAL_WEATHER
})