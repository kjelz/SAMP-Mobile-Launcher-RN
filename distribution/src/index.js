const glob = require('glob');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const findFiles = promisify(glob);
const { md5FileSync } = require('./md5');

const versionHash = Math.random().toString(36).substring(7);
const distributionGeneratePath = './build/distribution.json';

const dirCache = './cache';
const dirCacheSnow = './cache_snow';
const dirLauncher = './launcher';

const projectName = 'Touch Mobile Dark';
const packageName = 'com.touch.mobile.dark';

const cdnCache = 'https://pub-d7b45766851b46c9909e60ff6192c274.r2.dev/cache';
const cdnLauncher = 'https://pub-d7b45766851b46c9909e60ff6192c274.r2.dev/launcher';

const appVersion = '0.0.16';
const rss = 'https://touch-rp.com/api/launcher/news';

const filesContinue = ['settings.ini', 'gta_sa.set', 'svconfig.ini'];
const filesIgnore = ['samp_log.txt', 'crash_log.log', 'gtasatelem.set'];

const toGlob = p => path.resolve(p).replace(/\\/g, '/');

//----------------

(async () => {
	const cache = [];
	let cacheId = 1;
	const cacheSnow = [];
	let cacheSnowId = 1;

	// Launcher (nếu chưa có ./launcher/app-release.apk thì vẫn chạy bình thường)
	const clientPaths = fs.existsSync(dirLauncher)
		? await findFiles(`${toGlob(dirLauncher)}/app-release.apk`)
		: [];

	const clientCache =
		clientPaths.length > 0
			? {
					appVersion,
					name: 'app-release.apk',
					hash: await md5FileSync(clientPaths[0]),
					mtime: unixTimeStamp(fs.statSync(clientPaths[0]).mtime),
					bytes: fs.statSync(clientPaths[0]).size,
			  }
			: {
					appVersion,
					name: 'app-release.apk',
					hash: '',
					mtime: 0,
					bytes: 0,
			  };

	// Cache chính
	const absCache = path.resolve(dirCache);
	const filePaths = await findFiles(`${toGlob(dirCache)}/**/*`, { nodir: true });
	for (const filePath of filePaths) {
		const rel = path.relative(absCache, filePath).replace(/\\/g, '/');
		const parts = rel.split('/');
		const nameFile = parts.pop();

		if (filesIgnore.indexOf(nameFile) === -1) {
			cache.push({
				id: cacheId,
				name: nameFile,
				path: parts.join('/'),
				bytes: [fs.statSync(filePath).size],
				gpu: getGpu(nameFile),
			});
			cacheId++;
		}
	}

	// Cache mùa đông (nếu có)
	if (fs.existsSync(dirCacheSnow)) {
		const absCacheSnow = path.resolve(dirCacheSnow);
		const fileSnowPaths = await findFiles(`${toGlob(dirCacheSnow)}/**/*`, { nodir: true });
		for (const filePath of fileSnowPaths) {
			const rel = path.relative(absCacheSnow, filePath).replace(/\\/g, '/');
			const parts = rel.split('/');
			const nameFile = parts.pop();

			if (filesIgnore.indexOf(nameFile) === -1) {
				cacheSnow.push({
					id: cacheSnowId,
					name: nameFile,
					path: parts.join('/'),
					bytes: fs.statSync(filePath).size,
					gpu: getGpu(nameFile),
				});
				cacheSnowId++;
			}
		}
	}

	// Gộp cache mùa đông vào cache chính và cacheMode
	const cacheMode = [];
	for (const item of cache) {
		for (const snow of cacheSnow) {
			if (item.name === snow.name) {
				item.bytes.push(snow.bytes);
				cacheMode.push(item);
			}
		}
	}

	fs.mkdirSync(path.dirname(distributionGeneratePath), { recursive: true });
	fs.writeFileSync(
		distributionGeneratePath,
		JSON.stringify(
			{
				cache,
				cacheMode,
				projectName,
				packageName,
				versionHash,
				rss,
				cdnCache,
				cdnLauncher,
				filesContinue,
				launcher: clientCache,
				servers: [
					{
						id: 1,
						show: true,
						version: '1.0',
						icon: 'https://game.touch-rp.com/mobile/image/pro_icon.jpeg',
						events: [
							{
								title: 'x2 EXP',
								style: 'red',
							},
						],
						slot: 100,
						bonus: true,
						name: 'Vice RP - Server',
						description: 'SA-MP Mobile',
						address: '161.97.73.126:7777', // Đổi thành IP:Port server của bạn
						sampVersion: '0.3.7',
					},
				],
			},
			null,
			4
		)
	);

	console.log(`Xong! Đã quét ${cache.length} file -> ${distributionGeneratePath}`);
})().catch(error => {
	console.log('Lỗi:', error);
});

function unixTimeStamp(time) {
	const date = new Date(time);
	return Math.floor(date.getTime() / 1000);
}

function getGpu(file) {
	switch (file) {
		case 'txd.dxt.toc':
		case 'txd.dxt.tmb':
		case 'txd.dxt.dat':
		case 'samp.dxt.toc':
		case 'samp.dxt.tmb':
		case 'samp.dxt.dat':
		case 'mobile.dxt.toc':
		case 'mobile.dxt.tmb':
		case 'mobile.dxt.dat':
		case 'gta3.dxt.dat':
		case 'gta3.dxt.tmb':
		case 'gta3.dxt.toc':
		case 'gta_int.dxt.toc':
		case 'gta_int.dxt.tmb':
		case 'gta_int.dxt.dat':
		case 'touch.dxt.toc':
		case 'touch.dxt.tmb':
		case 'touch.dxt.dat': {
			return 'A';
		}
		case 'txd.etc.toc':
		case 'txd.etc.tmb':
		case 'txd.etc.dat':
		case 'samp.etc.toc':
		case 'samp.etc.tmb':
		case 'samp.etc.dat':
		case 'mobile.etc.toc':
		case 'mobile.etc.tmb':
		case 'mobile.etc.dat':
		case 'gta3.etc.dat':
		case 'gta3.etc.tmb':
		case 'gta3.etc.toc':
		case 'gta_int.etc.toc':
		case 'gta_int.etc.tmb':
		case 'gta_int.etc.dat':
		case 'touch.etc.toc':
		case 'touch.etc.tmb':
		case 'touch.etc.dat': {
			return 'M';
		}
		case 'txd.pvr.toc':
		case 'txd.pvr.tmb':
		case 'txd.pvr.dat':
		case 'samp.pvr.toc':
		case 'samp.pvr.tmb':
		case 'samp.pvr.dat':
		case 'mobile.pvr.toc':
		case 'mobile.pvr.tmb':
		case 'mobile.pvr.dat':
		case 'gta3.pvr.dat':
		case 'gta3.pvr.tmb':
		case 'gta3.pvr.toc':
		case 'gta_int.pvr.toc':
		case 'gta_int.pvr.tmb':
		case 'gta_int.pvr.dat':
		case 'touch.pvr.toc':
		case 'touch.pvr.tmb':
		case 'touch.pvr.dat': {
			return 'PT';
		}
		default:
			return '';
	}
}