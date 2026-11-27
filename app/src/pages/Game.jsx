import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
library.add(fas, far, fab)

import locations from '../content/locations.json'
import { createClock, advanceClock, getPeriod, formatTime, formatDuration } from '../systems/clock.js'
import { INITIAL_WEATHER, advanceWeather, WEATHER_INFO } from '../systems/weather.js'
import { rollSpawns, ALL_BUGS } from '../systems/spawn.js'

import Catalogue from './Catalogue.jsx'


// load scene and dialogue nodes only
const modules = import.meta.glob('../content/text/{scenes_*.json,dialogues_*.json}', {
	eager: true,
	import: 'default'
})
const nodes = Object.assign({}, ...Object.values(modules));
const init_id = Object.keys(nodes).find((id) => nodes[id].init);

const idFromHash = () => {
	const id = decodeURIComponent(window.location.hash.slice(1));
	return (nodes[id] ? id : init_id);
}

// a choice shows only if requirements are met
const hasRequirements = (requires = {}, state) =>
	Object.entries(requires).every(([key, value]) => state[key] === value);

//initial time + weather
const createWorld = () => ({
	clock: createClock(),
	weather: INITIAL_WEATHER
})

const choiceLabel = (choice) => {
	const duration = choice.time > 0 ? ` (${formatDuration(choice.time)})` : '';
	const hint = choice.hint ? ` | ${choice.hint}` : '';
	return (`${choice.text}${duration}${hint}`);
}


// 
// MAIN GAME FUNCTION 
// 

function Game() {
	const { t } = useTranslation();
	const [nodeId, setNodeId] = useState(idFromHash);
	const [state, setState] = useState({});
	const [activeMenu, setActiveMenu] = useState(null);
	const [world, setWorld] = useState(createWorld);
	const sceneRef = useRef(null);
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [activeLocation, setActiveLocation] = useState(() => {
		const firstNodeId = idFromHash();
		return (nodes[firstNodeId]?.location ?? null);
	});
	const [spawns, setSpawns] = useState([]);
	const [catalogue, setCatalogue] = useState({});
	const [announcement, setAnnouncement] = useState(null);

	// get current node from hash
	useEffect(() => {
		const changeHash = () => setNodeId(idFromHash())
		window.addEventListener('hashchange', changeHash);
		return () => window.removeEventListener('hashchange', changeHash);
	}, []);

	// keep focus on changing content
	useEffect(() => {
		sceneRef.current?.focus();
	}, [nodeId]);

	const currentNode = nodes[nodeId];

	const openMenu = (menu) => {
		setSidebarOpen(false);
		setActiveMenu(menu);
	};

	const closeMenu = () => setActiveMenu(null);

	// get location
	useEffect(() => {
		if (currentNode?.location)
			setActiveLocation(currentNode.location);
	}, [currentNode?.location]);

	const choose = (choice) => {
		if (choice.effects)
			setState((previous) => ({ ...previous, ...choice.effects }));
		if (choice.time > 0)
		{
			const clock = advanceClock(world.clock, choice.time);
			const weather = advanceWeather(world.weather, world.clock.total, clock.total);
			setWorld({clock, weather});
		}
		window.location.hash = choice.target;
	}

	// to be deleted
	const restart = () => {
		setState({});
		setWorld(createWorld());
		window.location.hash = init_id;
	}

	//global time and weather
	const locationKey = currentNode?.location ?? activeLocation;
	const location = locations[locationKey];
	const period = getPeriod(world.clock);
	const weatherInfo = WEATHER_INFO[world.weather];
	
	// bug spawn
	useEffect(() => {
		setSpawns(rollSpawns(location, locationKey, period, world.weather))
	}, [locationKey, period, world.weather])

	const catchBug = (spotId) => {
		const spawn = spawns.find((s) => s.spotId === spotId);
		if (!spawn)
			return;
		const { bug } = spawn;
		const isNew = !catalogue[bug.id];

		setSpawns((prev) => prev.filter((s) => s.spotId !== spotId));
		setCatalogue((prev) => ({...prev, [bug.id]: (prev[bug.id] ?? 0) + 1}));
		setAnnouncement({ bug, isNew });
	}

	// capture feedback
	useEffect(() => {
		if (!announcement)
			return;
		const id = setTimeout(() => setAnnouncement(null), 1000);
		return () => clearTimeout(id);
	}, [announcement]);

	if (!currentNode) {
		return (
			<main>
				<p>Error: {nodeId} doesn't exist</p>
			</main>
		)
	}

	const paragraphs = [].concat(currentNode.text);
	const choices = (currentNode.choices ?? []).filter((e) => hasRequirements(e.requires, state));
	const finish = choices.length === 0;
	const isDialogue = !!currentNode.speaker;

	//get background image
	const base = import.meta.env.BASE_URL;
	const locationDefaultImage = location?.[`${world.weather}-${period}`] ?? null;
	const sceneImage = currentNode.image && currentNode.image.trim() !== ''
		? currentNode.image
		: locationDefaultImage;
	const sceneBackground = sceneImage
		? { backgroundImage: `url(${base}img/` + sceneImage + ')' }
		: undefined;
	const spriteSrc = currentNode.sprite ? `${base}img/` + currentNode.sprite : null;

	return (
		<main className="min-h-screen m-0 flex flex-row gap-0 text-text-normal">
			{/* component for sidebar, only mobile */}
			{sidebarOpen && (
				<button
					type="button"
					aria-label="Close menu"
					className="fixed inset-0 z-30 bg-black/40 md:hidden"
					onClick={() => setSidebarOpen(false)}
				></button>
			)}
			{/* aside will be a sidebar with a menu button on mobile and fixed in tablet/pc */}
			<aside id="side-menu"
				className={[
					'fixed inset-y-0 left-0 z-40 w-3/4 bg-gradient-to-t from-green-dark to-green-med',
					'flex flex-col overflow-auto transition-transform duration-300',
					sidebarOpen 
					? 'translate-x-0' 
					: '-translate-x-full',
					'md:static md:translate-x-0 md:min-w-1/4 md:max-w-1/6 md:min-h-screen md:flex-shrink-0'
				].join(' ')}
			>
				<div id="pc-image" className="min-h-1/3 border-b-6 border-brown-light md:shrink-0 diagonal-bg">
					<img></img>
				</div>
				<div id="menu" className="flex flex-col justify-center text-center p-4 gap-2">
					<button className="button-side-menu font-chango" onClick={() => openMenu('catalogue')}>
						Catalogue
					</button>
					<button className="button-side-menu font-chango" onClick={() => openMenu('journal')}>Journal</button>
					<button className="button-side-menu font-chango" onClick={() => openMenu('bag')}>Bag</button>
				</div>
				<div id="minimap" className="border-t-6 min-h-full border-brown-light diagonal-bg">
					<img></img>
					<p>aaaaaaaaaa</p>
				</div>
			</aside>

			<section id="game" className="bg-background-tone-1-light min-h-screen w-full flex flex-col">
				<header className="bg-brown-light flex flex-row gap-4 min-h-12 justify-start items-center p-2 text-white">
					<button
						type="button"
						className="md:hidden rounded bg-brown-light px-3 py-2 text-white"
						onClick={() => setSidebarOpen(true)}
					>
						<FontAwesomeIcon icon="fa-solid fa-bars" />
					</button>
					{/* time component */}
					<div className="flex flex-row gap-4 items-center">
						<FontAwesomeIcon icon="fa-solid fa-clock" />
						<p>{formatTime(world.clock)}</p>
					</div>
					<p> | </p>
					{/* weather component */}
					<div className="flex flex-row gap-4 items-center">
						<FontAwesomeIcon icon={weatherInfo.icon} />
						<p>{weatherInfo.label}</p>
					</div>
				</header>

				{isDialogue ? (
					<div id="story" className="relative p-8 flex-1 overflow-hidden">
						<div className="relative w-full min-h-48 bg-background-tone-2-light bg-cover bg-cover bg-repeat-x overflow-hidden" style={sceneBackground}></div>
						<div className="absolute inset-0 bg-black/30"></div>
						{spriteSrc && (
							<img
								src={spriteSrc}
								alt={currentNode.spriteAlt ?? currentNode.alt ?? ''}
								className="absolute bottom-0 left-1/2 h-3/4 -translate-x-1/2 object-contain"
							/>
						)}
						<article ref={sceneRef} tabIndex={-1}
							className="absolute inset-x-4 bottom-4 gap-0"
						>
							<header className="w-fit">
								<h1 className="font-chango text-lg rounded-xl border-2 border-background-tone-2-light bg-background-tone-1-light/95 p-6">{currentNode.speaker}</h1>
							</header>
							<div className="font-balsamiq text-brown-light rounded-xl border-2 border-background-tone-2-light bg-background-tone-1-light/95 p-6">
								{paragraphs.map((p, i) => (
									<p key={i}>{p}</p>
								))}
								<nav aria-label="options" className="mt-4">
									<ul className="flex flex-row gap-2 text-txt-normal">
										{choices.map((choice) => (
											<li key={choice.target + choice.text}>
												<button type="button" onClick={() => choose(choice)}
												className="w-full text-left text-wrap text-txt-normal"	
												>
													{choiceLabel(choice)}
												</button>
											</li>
										))}
									</ul>
								</nav>
							</div>
						</article>
					</div>
				) : (
					<>
					{/* bug catching announcement */}
					<div role="status" aria-live="polite"
						className="fixed top-1/4 left-1/2 z-50 -translate-x-1/2">
						{announcement && (
							<p className="rounded-xl border-2 border-brown-light bg-background-tone-1-light p-4 font-balsamiq text-brown-light text-center slidein">
								{announcement.isNew
									? t('bug.first', { name: announcement.bug.name })
									: t('bug.caught', { name: announcement.bug.name })}
							</p>
						)}
					</div>
						<div id="story" className="bg-background-tone-2-light p-8 shrink-0">
							<article id="scene-image" className="relative w-full min-h-48 bg-background-tone-2-light bg-cover bg-cover bg-repeat-x overflow-hidden bg-blue-500"
								style={sceneBackground}>
								{(location?.spots ?? []).map((spot) => {
									const spawn = spawns.find((s) => s.spotId === spot.id);
									if (!spawn)
										return (null);
									return (
										<button
											key={spot.id}
											type="button"
											onClick={() => catchBug(spot.id)}
											style={{left: `${spot.x}%`, top: `${spot.y}%`, backgroundImage: `url(${base}img/${spawn.bug.image})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center'}}
											className="absolute -translate-x-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs text-white min-h-12 min-w-12"
										>
										</button>
									)
								})}
							</article>
							<article ref={sceneRef} tabIndex={-1} aria-live="polite" className="mt-4 h-auto overflow-auto">
								{paragraphs.map((p, i) => (
									<p key={i}>{p}</p>
								))}
							</article>
						</div>

						<div id="buttons" className="bg-background-tone-1-light flex flex-col flex-1 p-4 gap-4 overflow-auto">
							<nav aria-label="options">
								<ul>
									{choices.map((choice) => (
										<li key={choice.target + choice.text}>
											<button type="button" onClick={() => choose(choice)}
											className="w-full text-left text-wrap text-txt-normal"	
											>
												{choiceLabel(choice)}
											</button>
										</li>
									))}
								</ul>
							</nav>
						</div>
					</>
				)}

				<footer className="bg-background-tone-2-light mt-auto">
					<p className="uppercase font-balsamiq text-sm text-center">Link or credits or something. Version 0.0.0 {t('footer')}</p>
				</footer>
			</section>
			{activeMenu && (
			<dialog open className="fixed inset-0 z-[100] m-0 h-screen w-screen max-h-none max-w-none border-0 bg-black/10 p-4 pl-0"
				onClick={(e) => {
				if (e.target === e.currentTarget) 
					closeMenu();
				}}
			>
				<div className="h-full w-2/3" onClick={(e) => e.stopPropagation()}>
				{activeMenu === 'catalogue' && (
					<Catalogue catalogue={catalogue} onClose={closeMenu} />
				)}
				{activeMenu === 'bag' && (
					<div className="rounded-xl border-4 border-brown-light bg-background-tone-1-light p-6 text-brown-light">
					<h2 className="font-chango text-xl">Bag</h2>
					<button type="button" className="button-side-menu font-chango mt-6" onClick={closeMenu}>
						Close
					</button>
					</div>
				)}
				</div>
			</dialog>
			)}
		</main>
	)
}

export default Game