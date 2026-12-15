import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
library.add(fas, far, fab)

import { ALL_BUGS } from '../systems/spawn.js';
const base = import.meta.env.BASE_URL;

function Catalogue({ catalogue, onClose }) {
	return (
		<div className="h-full flex flex-col rounded-sm border-8 border-l-0 border-brown-light bg-yellow-light p-6 text-brown-light slidein-left overflow-hidden">
			<header className="flex flex-row justify-between items-start">
				<h2 className="font-chango text-xl">Catalogue</h2>
				<button type="button" className="font-chango" onClick={onClose}>
					<FontAwesomeIcon icon="fa-solid fa-reply"/> Close
				</button>
			</header>
			{/* I cant make the scrollbar appear a bit to the right, the scrollbar-gutter doesn't work */}
			<ul className="flex-1 mt-4 grid grid-cols-2 md:grid-cols-4 gap-6 overflow-scroll scrollbar-thumb-yellow-dark">
				{ALL_BUGS.map((bug) => {
				const count = catalogue[bug.id] ?? 0;
				return (
					<li key={bug.id} className="flex flex-col gap-3">
					<span
						className="w-full aspect-square flex-auto shrink-0 rounded bg-green-dark/40 mix-blend-multiply"
						style={{
							// backgroundColor:count > 0 ? var(--color-dark-green) : 'null',
							backgroundImage: count > 0 ? `url(${base}img/${bug.image})` : `url(${base}img/${bug.locked})`,
							backgroundPosition: 'center',
							backgroundRepeat: 'no-repeat',
							backgroundSize: '70%'
						}}
					/>
					<span className="left-0 font-balsamiq flex justify-between">
						{count > 0 ? bug.name : '???'}
						{count > 0 && <span className="font-chango">x{count}</span>}
					</span>
					</li>
				);
				})}
			</ul>
		</div>
	);
}

export default Catalogue;