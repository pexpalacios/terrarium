import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
library.add(fas, far, fab)

import '../index.css' 

// the label needs to be conected to the translation in UI jsons. init-menu-(face)-items
const CATEGORIES = [
	{ id: 'face', label: 'face', icon:'face-smile', options: 8 },
	{ id: 'hair', label: 'hair', icon:'scissors', options: 8 },
	{ id: 'top', label: 'top', icon:'shirt', options: 8 },
	{ id: 'bottom', label: 'bottom', icon:'person', options: 8 },
	{ id: 'feet', label: 'feet', icon:'socks', options: 8 },
]

const DEFAULT_LOOK = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]))


function App() {
	const navigate = useNavigate();
	const fileInput = useRef(null);
	const { t } = useTranslation();

	const [activeTab, setActiveTab] = useState(CATEGORIES[0].id);
	const [look, setLook] = useState(DEFAULT_LOOK);
	const [importError, setImportError] = useState('');

	const category = CATEGORIES.find((c) => c.id === activeTab);

	const choose = (index) => setLook((prev) => ({ ...prev, [activeTab]: index }));

	const handleImport = async (e) => 
	{
		const file = e.target.files?.[0];
		if (!file) 
			return ;
		try 
		{
			const save = JSON.parse(await file.text());
			const next = { ...DEFAULT_LOOK };
			for (const c of CATEGORIES) 
			{
				if (Number.isInteger(save?.look?.[c.id])) 
					next[c.id] = save.look[c.id];
			}
			setLook(next);
			setImportError('');
		} catch {
			setImportError('No se pudo leer el archivo. ¿Es un save de Terrarium?');
		}
		e.target.value = '';
	}

  return (
    <>
	<div className="min-h-screen w-full flex flex-col bg-background-tone-1-light">
			<header className="bg-brown-dark border-b-8 border-brown-light py-5 text-center">
				<h1 className="font-chango text-4xl md:text-5xl text-yellow-med drop-shadow-[0_3px_0_var(--color-brown-light)]">
					Terrarium
				</h1>
				<p className="font-balsamiq text-yellow-light/80 mt-1">
					{t("init-menu.undertitle")}
				</p>
			</header>

			<main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8 flex flex-col gap-6">
				<section id="dressup" className="relative h-1/2 flex flex-col md:flex-row gap-4 md:gap-0 rounded-2xl border-4 border-brown-dark bg-brown-med shadow-dbrown-lg overflow-hidden">
					{/* Player preview */}
					<aside id="player" className="md:w-1/3 min-h-72 flex flex-col items-center justify-center gap-4 p-6 bg-green-med">
						<div className="size-48 rounded-full bg-green-light/70 border-4 border-green-dark flex items-center justify-center">
							<FontAwesomeIcon icon="fa-solid fa-face-smile" className="text-7xl text-green-dark" />
						</div>
						{/* debug */}
						<ul className="font-balsamiq text-sm text-brown-dark text-center">
							{CATEGORIES.map((c) => (
								<li key={c.id}>
									{c.label}: <b>#{look[c.id] + 1}</b>
								</li>
							))}
						</ul>
					</aside>

					{/* options menu */}
					<div id="options-menu" className="h-full flex-1 flex flex-row bg-background-tone-2-light md:rounded-l-none">
						<nav id="options" aria-label="categories" className="w-16 sm:w-20 shrink-0 bg-brown-light">
							<ul role="tablist" className="flex flex-col">
								{CATEGORIES.map((c) => {
									const selected = c.id === activeTab
									return (
										<li key={c.id}>
											<button
												type="button"
												role="tab"
												aria-selected={selected}
												aria-label={t(`init-menu.${c.label}-items`)}
												title={t(`init-menu.${c.label}-items`)}
												onClick={() => setActiveTab(c.id)}
												className={`aspect-square w-full flex items-center justify-center text-xl sm:text-2xl cursor-pointer
													transition-colors
													${selected
														? 'border-2 border-l-4 border-brown-dark border-r-0 bg-background-tone-2-light text-brown-dark'
														: 'border-2 border-l-4 border-r-4 border-brown-dark text-brown-dark'}`}
											>
												<FontAwesomeIcon icon={`fa-solid  fa-${c.icon}`} />
											</button>
										</li>
									)
								})}
							</ul>
						</nav>

						<div role="tabpanel" className="flex-1 p-4 sm:p-6 overflow-auto">
							<h2 className="font-balsamiq font-bold text-xl text-brown-dark mb-4">
								{t(`init-menu.${category.label}-items`)}
							</h2>
							<ul className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-3">
								{Array.from({ length: category.options }, (_, i) => {
									const selected = look[activeTab] === i
									return (
										<li key={i}>
											<button
												type="button"
												aria-pressed={selected}
												aria-label={`${category.label} ${i + 1}`}
												onClick={() => choose(i)}
												className={`aspect-square w-full rounded-xl border-4 cursor-pointer transition-colors
													focus-visible:outline-3 focus-visible:outline-yellow-dark
													${selected
														? 'bg-yellow-light border-yellow-dark'
														: 'bg-background-tone-1-light border-gold-light hover:border-gold-dark'}`}
											>
												{/* preview of the sprite option */}
											</button>
										</li>
									)
								})}
							</ul>
						</div>
					</div>
				</section>

				<footer className="flex flex-wrap items-center gap-4">
					<input
						ref={fileInput}
						type="file"
						accept="application/json,.json"
						onChange={handleImport}
						className="hidden"
					/>
					<button type="button"
						onClick={() => fileInput.current?.click()}
						className="px-5 py-3 rounded-xl font-balsamiq font-bold cursor-pointer border-4 border-brown-med text-brown-med
							hover:bg-brown-med hover:text-yellow-light transition-colors"
					>
						{t("buttons.import")}
					</button>
					<button type="button"
						onClick={() => navigate('/game', { state: { look } })}
						className="px-6 py-3 rounded-xl font-balsamiq font-bold cursor-pointer border-4 border-green-dark bg-green-med text-brown-dark
							shadow-dgreen-sm hover:brightness-105 active:translate-y-1 active:shadow-none transition"
					>
						{t("buttons.start")}
					</button>
					{importError && (
						<p role="alert" className="font-balsamiq text-sm text-brown-light">
							{importError}
						</p>
					)}
				</footer>
			</main>
		</div>
    </>
  )
}

export default App
