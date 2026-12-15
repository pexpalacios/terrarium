import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
library.add(fas, far, fab)

import locations from '../content/locations-list.json'
import { createClock, advanceClock, getPeriod, formatTime, formatDuration } from '../systems/clock.js'
import { INITIAL_WEATHER, advanceWeather, WEATHER_INFO } from '../systems/weather.js'
import { rollSpawns, ALL_BUGS } from '../systems/spawn.js'

import Catalogue from './Catalogue.jsx'
import PhoneMenu from './PhoneMenu.jsx'


// load scene and dialogue nodes only
const modules = import.meta.glob('../content/text/{scenes_*.json,dialogues_*.json}', {
	eager: true,
	import: 'default'
});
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

// const choiceLabel = (choice) => {
// 	const duration = choice.time > 0 ? ` (${formatDuration(choice.time)})` : '';
// 	const hint = choice.hint ? ` | ${choice.hint}` : '';
// 	return (`${choice.text}${duration}${hint}`);
// }

const stripNumber = (text) => text.replace(/^\s*\d+\)\s*/, '');

function ChoiceList({ choices, onChoose }) {
	return (
		<ul className="flex flex-col gap-2">
			{choices.map((choice, i) => (
				<li key={choice.target + choice.text}>
					<button type="button" onClick={() => onChoose(choice)} aria-keyshortcuts={String(i + 1)}
						className="flex w-full items-center rounded-lg gap-3 bg-none px-3 py-3 text-left font-balsamiq text-brown-med transition-colors hover:border-gold-dark hover:bg-yellow-light focus-visible:outline-3 focus-visible:outline-yellow-dark"
					>
						{i < 9 && (
							<kbd className="hidden size-7 shrink-0 items-center justify-center text-sm font-bold md:inline-flex">
								{i + 1}
							</kbd>
						)}
						<span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brown-med text-yellow-light">
							<FontAwesomeIcon icon={choice.icon ?? 'fa-solid fa-chevron-right'} />
						</span>
						<span className="min-w-0 flex-1">
							<span className="block font-bold break-words">{stripNumber(choice.text)}</span>
							{choice.hint && (
								<span className="block text-sm text-brown-light break-words">{choice.hint}</span>
							)}
						</span>
						{choice.time > 0 && (
							<span className="flex shrink-0 items-center gap-1 rounded-full bg-background-tone-2-light px-2 py-1 text-xs">
								<FontAwesomeIcon icon="fa-regular fa-clock" />
								{formatDuration(choice.time)}
							</span>
						)}
					</button>
				</li>
			))}
		</ul>
	);
}

// 
// MAIN GAME FUNCTION 
// 

function Game() {
	const { t, i18n } = useTranslation();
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
	const [toast, setToast] = useState(null);
	const [theme, setTheme] = useState(() => {
		try {
			return localStorage.getItem('theme')
				?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
		} catch {
			return 'light';
		}
	});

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

	// 
	useEffect(() => {
		const onKeyDown = (e) => {
			if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) 
				return;
			if (e.target.closest?.('input, textarea, select')) 
				return;
			if (e.key === 'Escape') 
			{
				setActiveMenu(null);
				return;
			}
			if (activeMenu) 
				return;
			const n = Number(e.key);
			if (Number.isInteger(n) && n >= 1 && n <= 9 && choices[n - 1])
				choose(choices[n - 1]);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	});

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

	// theme on/off and language
	useEffect(() => {
		document.documentElement.classList.toggle('dark', theme === 'dark');
		try { localStorage.setItem('theme', theme); } catch { /* sin storage, no pasa nada */ }
	}, [theme]);
	const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

	const lang = (i18n.resolvedLanguage ?? 'en').slice(0, 2);
	const toggleLang = () => i18n.changeLanguage(lang === 'es' ? 'en' : 'es');


	// save, load and export game
	const saveGame = () => {
		
	};

	const loadGame = () => {
		
	};

	const exportGame = () => {
		
	};

	// to be deleted
	const restart = () => {
		setState({});
		setWorld(createWorld());
		window.location.hash = init_id;
	}

	// global time and weather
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

	const phoneApps = [
		{ id: 'catalogue', icon: 'fa-solid fa-bug', label: 'Catalogue', onClick: () => openMenu('catalogue') },
		{ id: 'journal', icon: 'fa-solid fa-book-open', label: 'Journal', onClick: () => openMenu('journal') },
		{ id: 'bag', icon: 'fa-solid fa-bag-shopping', label: 'Bag', onClick: () => openMenu('bag') },
		{ id: 'save', icon: 'fa-solid fa-floppy-disk', label: t('ui.save', 'Save'), onClick: saveGame },
		{ id: 'load', icon: 'fa-solid fa-folder-open', label: t('ui.load', 'Load'), onClick: loadGame },
		{ id: 'export', icon: 'fa-solid fa-file-export', label: t('ui.export', 'Export'), onClick: exportGame },
	]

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
		<main className="min-h-screen m-0 flex flex-row gap-0 text-brown-med">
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
					'flex flex-col overflow-y-auto fixed inset-y-0 left-0 z-40 w-3/4 max-w-sm items-center',
					'transition-transform duration-300',
					sidebarOpen ? 'translate-x-0' : '-translate-x-full',
					'md:sticky md:top-0 md:h-screen md:w-72 lg:w-80 xl:w-96 md:max-w-none md:translate-x-0 md:shrink-0 md:self-start',
					'bg-gradient-to-t from-green-dark to-green-med'
				].join(' ')}
			>
				{/* player character sprite*/}
				<div id="pc-image" className="flex w-full shrink-0 justify-center p-4 diagonal-bg">
					<img alt="" className="aspect-[3/4] h-[50vh] max-h-120 min-h-48 rounded-xl border-4 border-yellow-light bg-amber-100/50 object-cover shadow-lg" />
				</div>
				{/* phone menu */}
				<nav id="phone" aria-label="Menu" className="flex w-full flex-1 items-center justify-center p-1 diagonal-bg">
					<PhoneMenu apps={phoneApps} time={formatTime(world.clock)} background={`${base}img/bg-placeholder.png`} />
				</nav>
				{/* minimap */}
				<div id="minimap" className="w-full shrink-0 p-4 diagonal-bg">
					<img alt="" className="aspect-[16/10] w-full rounded-xl border-4 border-yellow-light bg-amber-100/50 object-cover shadow-lg" />
				</div>
			</aside>
			{/* Game section */}
			<section id="game" className="bg-background-tone-1-light min-h-screen w-full flex flex-col">
				<header className="flex min-h-16 flex-row flex-wrap items-center gap-3 border-b-8 border-brown-light bg-brown-dark px-4 py-3 text-yellow-light md:min-h-20 md:px-8">
					{/* show sidebar button, only mobile */}
					<button
						type="button"
						aria-label="Menu"
						className="header-info md:hidden"
						onClick={() => setSidebarOpen(true)}
					>
						<FontAwesomeIcon icon="fa-solid fa-bars" />
					</button>
					{/* time / weather / money */}
					<div className="flex flex-row flex-wrap items-center gap-2 font-balsamiq">
						<div className="header-info">
							<FontAwesomeIcon icon="fa-solid fa-clock" className="text-yellow-med" />
							<p>{formatTime(world.clock)}</p>
						</div>
						<div className="header-info">
							<FontAwesomeIcon icon={weatherInfo.icon} className="text-yellow-med" />
							<p>{weatherInfo.label}</p>
						</div>
						<div className="header-info">
							<FontAwesomeIcon icon="fa-solid fa-euro" className="text-yellow-med" />
							<p>00.00</p>
						</div>
					</div>
					{/* language / theme */}
					<div className="ml-auto flex flex-row items-center gap-2">
						<button type="button" className="header-info" onClick={toggleLang}
							aria-label={t('ui.language', 'Change language')} title={t('ui.language', 'Change language')}>
							<FontAwesomeIcon icon="fa-solid fa-globe" className="relative" />
							<span className="relative font-chango">{lang.toUpperCase()}</span>
						</button>
						<button type="button" className="header-info" onClick={toggleTheme}
							aria-label={t('ui.theme', 'Change theme')} title={t('ui.theme', 'Change theme')}
							aria-pressed={theme === 'dark'}>
							<FontAwesomeIcon icon={theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'} className="relative" />
						</button>
					</div>
				</header>
				{/* Dialogue mode */}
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
									<ChoiceList choices={choices} onChoose={choose} />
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
					{/* Story mode */}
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
							<nav aria-label="options" className="mx-auto w-full max-w-3xl">
								<ChoiceList choices={choices} onChoose={choose} />
							</nav>
						</div>
					</>
				)}

				<footer className="mt-auto flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-6 border-brown-light bg-brown-dark px-6 py-4 font-balsamiq text-sm text-yellow-light md:px-8">
					<p className="flex items-center gap-2 font-chango text-base">
						<FontAwesomeIcon icon="fa-solid fa-leaf" className="text-green-med" />
						Terrarium <span className="font-balsamiq text-sm text-yellow-light/70">v0.0.0</span>
					</p>
					<p className="text-yellow-light/70">{t('footer')}</p>
				</footer>
			</section>
			<div role="status" aria-live="polite" className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
				{toast && (
					<p className="slidein rounded-full border-2 border-brown-light bg-background-tone-1-light px-5 py-2 font-balsamiq text-brown-light shadow-lg">
						{toast}
					</p>
				)}
			</div>
			{/* button menus */}
			{activeMenu && (
			<dialog open className="fixed inset-0 z-[100] m-0 h-screen w-screen max-h-none max-w-none border-0 bg-black/10 p-4 pl-0"
				onClick={(e) => {
				if (e.target === e.currentTarget) 
					closeMenu();
				}}
			>
				<div className="h-full w-full md:w-1/3" onClick={(e) => e.stopPropagation()}>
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