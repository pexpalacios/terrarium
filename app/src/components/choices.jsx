import { useEffect } from 'react'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
library.add(fas, far, fab)

import { formatDuration } from '../systems/world.js'

const stripNumber = (text) => text.replace(/^\s*\d+\)\s*/, '');

function ChoiceList({ choices, onChoose }) {
		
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
		return () => window.removeEventListener('keydown', onKeyDown);1
	});
	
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
							<span className="flex shrink-0 items-center gap-1 rounded-full bg-yellow-med border-1 border-yellow-dark px-2 py-1 text-lg">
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

export default ChoiceList