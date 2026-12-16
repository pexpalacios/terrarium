import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
library.add(fas, far, fab)

import '../index.css' 

import { ALL_BUGS } from '../systems/bugs.js';
const base = import.meta.env.BASE_URL;

function Catalogue({ catalogue, onClose }) {
	const total = Object.keys(ALL_BUGS).length;      // si ALL_BUGS es un array: ALL_BUGS.length
	const discovered = Object.keys(catalogue).length;
	const percent = Math.trunc(total > 0 ? (discovered / total) * 100 : 0);

	return (
		<div className="h-full flex flex-col rounded-sm border-8 border-l-0 border-brown-light bg-yellow-light p-4 slidein-left overflow-hidden">
			<header className="flex flex-row justify-between items-start">
				<h2 className="font-chango text-xl text-brown-med">Catalogue</h2>
				<button type="button" className="font-chango header-info bg-brown-light" onClick={onClose}>
					<FontAwesomeIcon icon="fa-solid fa-reply"/> Close
				</button>
			</header>
			<div className="flex flex-col text-brown-med gap-1 mt-3 font-bold">
				<div className="flex flex-row justify-between items-start">
					<span>Collection completion</span>
					<span>{percent}%</span>
				</div>
				<div class="w-full bg-blue-400 rounded-full h-2">
					<div class="bg-yellow-dark h-2 rounded-full" style={{width: `${percent}%`}}></div>
				</div>
			</div>
			{/* I cant make the scrollbar appear a bit to the right, the scrollbar-gutter doesn't work */}
			<ul className="flex flex-row flex-wrap items-start mt-4 gap-6 overflow-y-scroll overflow-x-hidden scrollbar-thumb-yellow-dark">
				{ALL_BUGS.map((bug) => {
				const count = catalogue[bug.id] ?? 0;
				return (
					<li key={bug.id} className="flex flex-col gap-3">
					<span
						className="w-full aspect-square h-50 rounded bg-green-dark/40 mix-blend-multiply"
						style={{
							// backgroundColor:count > 0 ? var(--color-dark-green) : 'null',
							backgroundImage: count > 0 ? `url(${base}img/${bug.image})` : `url(${base}img/${bug.locked})`,
							backgroundPosition: 'center',
							backgroundRepeat: 'no-repeat',
							backgroundSize: '70%'
						}}
					/>
					<span className="left-0 font-balsamiq flex justify-between text-brown-med">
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