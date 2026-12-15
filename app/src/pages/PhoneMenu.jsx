import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

function PhoneMenu({ apps, time, background }) {
	return (
		<div className="relative flex w-full h-full flex-col overflow-hidden bg-linear-to-b from-green-gradient-light to-green-gradient-dark bg-cover bg-center border-8 rounded-xl"
			style={background ? { backgroundImage: `url(${background})` } : undefined}
		>
			{/* status bar */}
			<div className="relative flex items-center justify-between bg-background-tone-1-light px-5 py-2 font-balsamiq text-md text-brown-dark font-bold">
				<span>{time}</span>
				<span aria-hidden="true" className="absolute top-2 left-1/2 flex h-4 w-14 -translate-x-1/2 items-center justify-end rounded-full bg-black pr-2">
					<span className="size-1.5 rounded-full bg-slate-600" />
				</span>
				<span aria-hidden="true" className="flex items-center gap-2">
					<FontAwesomeIcon icon="fa-solid fa-signal" />
					<FontAwesomeIcon icon="fa-solid fa-wifi" />
					<FontAwesomeIcon icon="fa-solid fa-battery-three-quarters" />
				</span>
			</div>

			{/* apps */}
			<ul className="grid grid-cols-3 gap-x-3 gap-y-4 p-4">
				{apps.map((app) => (
					<li key={app.id} className="flex min-w-0 flex-col items-center gap-1">
						<button
							type="button"
							onClick={app.onClick}
							disabled={app.disabled}
							aria-label={app.ariaLabel ?? app.label}
							title={app.ariaLabel ?? app.label}
							className="button-side-menu flex aspect-square w-full items-center justify-center rounded-2xl p-0 text-2xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:transform-none"
						>
							<FontAwesomeIcon icon={app.icon} className="relative" />
						</button>
						<span className="max-w-full truncate font-balsamiq text-xs font-bold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
							{app.label}
						</span>
					</li>
				))}
			</ul>

			{/* navbar */}
			<div aria-hidden="true" className="mt-auto flex items-center justify-around bg-background-tone-1-light py-6 text-brown-dark">
				<FontAwesomeIcon icon="fa-solid fa-caret-left" />
				<FontAwesomeIcon icon="fa-regular fa-circle" />
				<FontAwesomeIcon icon="fa-regular fa-square" />
			</div>
			{/* <div className ="absolute pinter-events-none inset-0 z-10 bg-size-[100%_100%] bg-[url(/img/randomphone.png)] bg-contain bg-no-repeat bg-center"></div>*/}
		</div>
	)
}

export default PhoneMenu