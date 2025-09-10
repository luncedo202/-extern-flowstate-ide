import React, { useState, useEffect, useRef } from 'react';
import { auth } from '../firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, updateProfile } from 'firebase/auth';
import { ChatMessage } from '../components/GitHubCopilotChat';
import GitHubCopilotChat from '../components/GitHubCopilotChat';
import { SimpleDeployment } from '../components/SimpleDeployment';
import { CompactDeployment } from '../components/CompactDeployment';

const UNSPLASH_ACCESS_KEY = "WCyshy6SKSWFVfg3tenfIGXzpndRy5sETXmIJ7oimwA";
const App = (): JSX.Element => {
	const [abortController, setAbortController] = useState<AbortController | null>(null);
	// Daily credits system
	const DAILY_CREDITS = 5;
	const [creditsLeft, setCreditsLeft] = useState(DAILY_CREDITS);
	const [lastPromptDate, setLastPromptDate] = useState<string>("");
	const [creditError, setCreditError] = useState<string>("");
	useEffect(() => {
		// On mount, check localStorage for credits and date
		const today = new Date().toISOString().slice(0, 10);
		const storedDate = localStorage.getItem("promptDate") || "";
		const storedCredits = parseInt(localStorage.getItem("promptCredits") ?? DAILY_CREDITS.toString(), 10);
		if (storedDate !== today || isNaN(storedCredits) || storedCredits > DAILY_CREDITS) {
			setCreditsLeft(DAILY_CREDITS);
			localStorage.setItem("promptDate", today);
			localStorage.setItem("promptCredits", DAILY_CREDITS.toString());
		} else {
			setCreditsLeft(storedCredits);
		}
		setLastPromptDate(today);
	}, []);
	// Ask/Generate toggle state
	const [askMode, setAskMode] = useState<'ask' | 'generate'>('generate');
	// Profile modal state
	const [showProfileModal, setShowProfileModal] = useState(false);
	const [profileName, setProfileName] = useState('');
	const [profileError, setProfileError] = useState('');
	const [isSignUp, setIsSignUp] = useState(false);
	const [user, setUser] = useState<any>(null);
	const [loginOpen, setLoginOpen] = useState(false);
	const [loginEmail, setLoginEmail] = useState('');
	const [loginPassword, setLoginPassword] = useState('');
	const [loginError, setLoginError] = useState('');

		useEffect(() => {
			const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
				setUser(firebaseUser);
				setLoginOpen(!firebaseUser);
				// If user is logged in and has no displayName, prompt for profile
				if (firebaseUser && !firebaseUser.displayName) {
					setShowProfileModal(true);
					setProfileName('');
				} else {
					setShowProfileModal(false);
				}
			});
			return () => unsubscribe();
		}, []);


		const handleLogin = async (e: React.FormEvent) => {
			e.preventDefault();
			setLoginError('');
			if (isSignUp) {
				// Sign up flow
				try {
					await createUserWithEmailAndPassword(auth, loginEmail, loginPassword);
					setLoginOpen(false);
				} catch (err: any) {
					setLoginError(err.message || 'Sign up failed');
				}
			} else {
				// Sign in flow
				try {
					await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
					setLoginOpen(false);
				} catch (err: any) {
					setLoginError(err.message || 'Login failed');
				}
			}
		};

		const handleLogout = async () => {
			await signOut(auth);
		};

		const handleDeploymentComplete = (url: string) => {
			setDeployedUrls(prev => [...prev, url]);
		};

		// Save profile (displayName)
		const handleSaveProfile = async (e: React.FormEvent) => {
			e.preventDefault();
			setProfileError('');
			if (!profileName.trim()) {
				setProfileError('Display name is required');
				return;
			}
			try {
				if (auth.currentUser) {
					await updateProfile(auth.currentUser, { displayName: profileName });
					setShowProfileModal(false);
					setUser({ ...auth.currentUser });
				}
			} catch (err: any) {
				setProfileError(err.message || 'Failed to update profile');
			}
		};
	const [showRightPane, setShowRightPane] = useState(true);
	const [activeTab, setActiveTab] = useState<'pages' | 'chat'>('pages');
	const [currentPage, setCurrentPage] = useState<string | null>(null);
	const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
	const [isGenerating, setIsGenerating] = useState(false);
	const [generationStatus, setGenerationStatus] = useState('');
	const [searchTerm, setSearchTerm] = useState('');
	const [onlineImages, setOnlineImages] = useState<string[]>([]);
	const [loadingImages, setLoadingImages] = useState(false);
	const [previewHtml, setPreviewHtml] = useState<string>('');
	const [previewHistory, setPreviewHistory] = useState<string[]>([]);
	const [deployedUrls, setDeployedUrls] = useState<string[]>([]);
	const iframeRef = useRef<HTMLIFrameElement>(null);

	// Update iframe content when previewHtml changes
	useEffect(() => {
		if (iframeRef.current) {
			const iframeDoc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
			if (iframeDoc) {
				const content = previewHtml || `
					<div style="
						display: flex; 
						align-items: center; 
						justify-content: center; 
						height: 100vh; 
						margin: 0; 
						font-family: Inter, sans-serif; 
						background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
						color: white;
						text-align: center;
					">
						<div>
							<h2 style="margin: 0 0 16px 0; font-size: 24px; font-weight: 600;">Live Preview</h2>
							<p style="margin: 0; opacity: 0.8; font-size: 16px;">Generate content in the chat to see it here</p>
						</div>
					</div>
				`;
				
				const fullHtml = `<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<base target="_self">
</head>
<body style="margin: 0; padding: 0;">
	${content}
</body>
</html>`;
				iframeDoc.open();
				iframeDoc.write(fullHtml);
				iframeDoc.close();
			}
		}
	}, [previewHtml]);

	// Deepseek AI code generator
	const DEEPSEEK_API_KEY = "sk-9f95b1cc3ed84b3289591d797e3fb327";
	const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";


	// Streaming Deepseek AI code generator (generic, takes systemPrompt)
	const streamDeepseekResponse = async (
		prompt: string,
		systemPrompt: string,
		onStreamChunk: (chunk: string) => void,
		history: ChatMessage[] = [],
		model: string = "deepseek-reasoner"
	) => {
		// Build messages array with system prompt, then chat history, then current prompt
		const messages = [
			{ role: "system", content: systemPrompt },
			...history.map(msg => ({ role: msg.role, content: msg.content })),
			{ role: "user", content: prompt }
		];
		const controller = new AbortController();
			setAbortController(controller);
		let response;
		try {
			response = await fetch(DEEPSEEK_API_URL, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
				},
				body: JSON.stringify({
					model,
					messages,
					max_tokens: 2048,
					temperature: 0.7,
					stream: true,
				}),
				signal: controller.signal,
			});
		} catch (err) {
			if ((err as Error).name === 'AbortError') {
				onStreamChunk('<div>Generation stopped by user.</div>');
				setGenerationStatus('Generation stopped.');
				setIsGenerating(false);
				setAbortController(null);
				return;
			}
			throw err;
		}

		if (!response.body) {
			// Fallback: non-streaming
			const data = await response.json();
			onStreamChunk(data.choices?.[0]?.message?.content || "<div>Sorry, no code generated.</div>");
			setAbortController(null);
			return;
		}

		const reader = response.body.getReader();
		const decoder = new TextDecoder("utf-8");
		let fullText = "";
		let done = false;

		while (!done) {
			try {
				const { value, done: doneReading } = await reader.read();
				done = doneReading;
				if (value) {
					const chunk = decoder.decode(value, { stream: true });
					chunk.split("data: ").forEach((line) => {
						if (!line.trim() || line.trim() === "[DONE]") return;
						try {
							const json = JSON.parse(line);
							const delta = json.choices?.[0]?.delta?.content || "";
							if (delta) {
								fullText += delta;
								onStreamChunk(fullText);
							}
						} catch {
							// ignore malformed lines
						}
					});
				}
			} catch (err) {
				if ((err as Error).name === 'AbortError') {
					onStreamChunk('<div>Generation stopped by user.</div>');
					setGenerationStatus('Generation stopped.');
					setIsGenerating(false);
					setAbortController(null);
					return;
				}
				throw err;
			}
		}
		setAbortController(null);
	};

	// Handler for sending chat messages


	// Handler for sending chat messages with dual streaming (chat + code)
	const generateUniqueId = () => {
		return Date.now().toString() + '-' + Math.random().toString(36).slice(2, 8) + '-' + Math.floor(Math.random() * 1000000) + '-' + crypto.getRandomValues(new Uint32Array(1))[0];
	};

	const handleSendMessage = async (message: string) => {
		setIsGenerating(true);
		const uniqueId = generateUniqueId();
		setChatHistory(prev => [
			...prev,
			{ id: uniqueId, role: 'user', content: message, timestamp: new Date() }
		]);
		setGenerationStatus('Generating code...');

		// 1. Stream conversational response to chat/taskpane
		const assistantMsgId = generateUniqueId();
		setChatHistory(prev => [
			...prev,
			{ id: assistantMsgId, role: 'assistant', content: '', timestamp: new Date() }
		]);

		// 2. Stream code response to live preview
		let codeBuffer = previewHtml; // preserve current preview until new HTML is streamed

		// Start both requests in parallel
		await Promise.all([
			// Conversational response
			streamDeepseekResponse(
				message,
				"You are an expert web developer AI assistant. Respond concisely and elegantly, only with the most important information the user needs to know. Use plain English. Do not generate or return code unless the user explicitly asks for code. Keep responses brief and focused, like GitHub Copilot chat.",
				(chunk) => {
						{/* Stop Generation Button */}
						{isGenerating && (
							<button
								onClick={() => {
									if (abortController) {
										abortController.abort();
									}
								}}
								style={{
									background: '#f87171',
									color: '#fff',
									border: 'none',
									borderRadius: 8,
									padding: '8px 16px',
									fontWeight: 600,
									fontSize: 15,
									boxShadow: '0 2px 8px #0002',
									cursor: 'pointer',
									margin: '16px 0'
								}}
							>
								Stop Generation
							</button>
						)}
					setChatHistory(prev =>
						prev.map(msg =>
							msg.id === assistantMsgId
								? { ...msg, content: chunk }
								: msg
						)
					);
				},
				chatHistory
			),
			// Code response for live preview
			streamDeepseekResponse(
				message,
				"You are an expert web developer AI. Generate a complete HTML file for a website based on the user's prompt. Only return the HTML code, nothing else.",
				(chunk) => {
					// Extract HTML from code block if present
					let htmlMatch = chunk.match(/```html([\s\S]*?)```/i);
					let html = htmlMatch ? htmlMatch[1].trim() : chunk;
					// Remove markdown headings and explanations, but preserve <style> tags
					// Remove lines that start with # or are plain text before the first tag, but keep <style> tags
					html = html.replace(/^#.*$/gm, '').replace(/^[^<]*$/gm, '').trim();
					// If there are multiple <style> tags, keep them all
					const styleTags = chunk.match(/<style[\s\S]*?<\/style>/gi);
					if (styleTags && styleTags.length) {
						// If <style> tags are not already in html, prepend them
						styleTags.forEach(tag => {
							if (!html.includes(tag)) {
								html = tag + html;
							}
						});
					}
					codeBuffer = html;
					setPreviewHistory(prev => [...prev, previewHtml]);
					setPreviewHtml(html);
				},
				chatHistory,
				"deepseek-coder"
			)
		]);

		// If nothing valid was generated, show a fallback message
		if (!codeBuffer.trim() || !/(<html|<body|<div|<head)/i.test(codeBuffer)) {
			setPreviewHtml("<div style='color:#888;text-align:center;padding:2em;font-size:1.2em;'>No website preview available for this prompt.</div>");
		}
		setIsGenerating(false);
		setGenerationStatus('');
	};

	// Fetch images from Unsplash
	const fetchUnsplashImages = async (query: string) => {
		setLoadingImages(true);
		try {
			const res = await fetch(
				`https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=8&client_id=${UNSPLASH_ACCESS_KEY}`
			);
			const data = await res.json();
			setOnlineImages(data.results.map((img: any) => img.urls.small));
		} catch (e) {
			setOnlineImages([]);
		}
		setLoadingImages(false);
	};

	// Show default images on initial load
	useEffect(() => {
		fetchUnsplashImages('nature'); // or any default topic
	}, []);

				const handleGoogleSignIn = async () => {
					setLoginError('');
					try {
						const provider = new GoogleAuthProvider();
						await signInWithPopup(auth, provider);
						setLoginOpen(false);
					} catch (err: any) {
						setLoginError(err.message || 'Google sign-in failed');
					}
				};

					// Profile modal for new users
					if (showProfileModal && user) {
						return (
							<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f7f8fa' }}>
								<div style={{ background: '#fff', padding: 32, borderRadius: 12, boxShadow: '0 2px 16px #0001', minWidth: 340 }}>
									<h2 style={{ marginBottom: 18, color: '#7f9cf5', fontWeight: 700, fontSize: 24 }}>Set up your profile</h2>
									<form onSubmit={handleSaveProfile}>
										<input
											type="text"
											placeholder="Display Name"
											value={profileName}
											onChange={e => setProfileName(e.target.value)}
											style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 6, border: '1px solid #d1d5db', fontSize: 15 }}
											required
										/>
										{profileError && <div style={{ color: '#f87171', marginBottom: 10 }}>{profileError}</div>}
										<button type="submit" style={{ width: '100%', background: '#7f9cf5', color: '#fff', border: 'none', borderRadius: 6, padding: 12, fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>Save Profile</button>
									</form>
								</div>
							</div>
						);
					}

					if (!user) {
					return (
						<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f7f8fa' }}>
							<div style={{ background: '#fff', padding: 32, borderRadius: 12, boxShadow: '0 2px 16px #0001', minWidth: 340 }}>
								<h2 style={{ marginBottom: 18, color: '#7f9cf5', fontWeight: 700, fontSize: 24 }}>
									{isSignUp ? 'Sign up for Extern Flowstate' : 'Sign in to Extern Flowstate'}
								</h2>
								<form onSubmit={handleLogin}>
									<input
										type="email"
										placeholder="Email"
										value={loginEmail}
										onChange={e => setLoginEmail(e.target.value)}
										style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 6, border: '1px solid #d1d5db', fontSize: 15 }}
										required
									/>
									<input
										type="password"
										placeholder="Password"
										value={loginPassword}
										onChange={e => setLoginPassword(e.target.value)}
										style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 6, border: '1px solid #d1d5db', fontSize: 15 }}
										required
									/>
									{loginError && <div style={{ color: '#f87171', marginBottom: 10 }}>{loginError}</div>}
									<button type="submit" style={{ width: '100%', background: '#7f9cf5', color: '#fff', border: 'none', borderRadius: 6, padding: 12, fontWeight: 600, fontSize: 16, cursor: 'pointer', marginBottom: 8 }}>
										{isSignUp ? 'Sign Up' : 'Sign In'}
									</button>
								</form>
								<button
									type="button"
									onClick={handleGoogleSignIn}
									style={{ width: '100%', background: '#fff', color: '#333', border: '1px solid #d1d5db', borderRadius: 6, padding: 12, fontWeight: 600, fontSize: 16, cursor: 'pointer', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
								>
									<svg width="22" height="22" viewBox="0 0 48 48" style={{ marginRight: 8 }}><g><path fill="#4285F4" d="M24 9.5c3.54 0 6.7 1.22 9.19 3.23l6.85-6.85C35.91 2.36 30.28 0 24 0 14.82 0 6.71 5.13 2.69 12.56l7.98 6.2C12.13 13.13 17.62 9.5 24 9.5z"/><path fill="#34A853" d="M46.1 24.55c0-1.64-.15-3.22-.42-4.74H24v9.01h12.42c-.54 2.9-2.18 5.36-4.65 7.02l7.19 5.6C43.93 37.36 46.1 31.45 46.1 24.55z"/><path fill="#FBBC05" d="M10.67 28.13a14.5 14.5 0 010-8.26l-7.98-6.2A23.94 23.94 0 000 24c0 3.93.94 7.65 2.69 10.87l7.98-6.2z"/><path fill="#EA4335" d="M24 44c6.28 0 11.91-2.07 15.87-5.65l-7.19-5.6c-2.01 1.35-4.59 2.15-8.68 2.15-6.38 0-11.87-3.63-13.33-8.87l-7.98 6.2C6.71 42.87 14.82 48 24 48z"/></g></svg>
									Sign in with Google
								</button>
								<div style={{ marginTop: 16, textAlign: 'center' }}>
									{isSignUp ? (
										<>
											Already have an account?{' '}
											<button type="button" style={{ color: '#7f9cf5', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }} onClick={() => { setIsSignUp(false); setLoginError(''); }}>
												Sign In
											</button>
										</>
									) : (
										<>
											Don&apos;t have an account?{' '}
											<button type="button" style={{ color: '#7f9cf5', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }} onClick={() => { setIsSignUp(true); setLoginError(''); }}>
												Sign Up
											</button>
										</>
									)}
								</div>
							</div>
						</div>
					);
				}

		// IDE UI below only shows after login
		return (
			<div style={{ display: 'flex', height: '100vh', fontFamily: 'Inter, sans-serif', background: '#f7f8fa' }}>
					{/* Sidebar */}
				<aside style={{ 
					width: 360, 
					background: '#23272f', 
					color: '#fff', 
					display: 'flex', 
					flexDirection: 'column', 
					borderRight: '1px solid #e5e7eb',
					minHeight: 0,
					overflow: 'hidden'
				}}>
						{/* Stop button near send button */}
						{isGenerating && (
							<button
								onClick={() => abortController && abortController.abort()}
								style={{
									background: '#f87171',
									color: '#fff',
									border: 'none',
									borderRadius: 8,
									padding: '8px 20px',
									fontWeight: 600,
									fontSize: 16,
									boxShadow: '0 2px 8px #0002',
									cursor: 'pointer',
									margin: '8px 0 12px 0',
									alignSelf: 'flex-end',
									width: 'fit-content'
								}}
							>
								Stop
							</button>
						)}
						{/* User profile section */}
						<div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 18, borderBottom: '1px solid #333', background: '#23272f' }}>
							{user.photoURL ? (
								<img src={user.photoURL} alt="Profile" style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '2px solid #7f9cf5' }} />
							) : (
								<div style={{ width: 44, height: 44, borderRadius: '50%', background: '#7f9cf5', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 22 }}>
									{user.displayName ? user.displayName[0].toUpperCase() : '?'}
								</div>
							)}
							<div style={{ flex: 1 }}>
								<div style={{ fontWeight: 700, fontSize: 16, color: '#fff' }}>{user.displayName || 'No Name'}</div>
								<div style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2, wordBreak: 'break-all' }}>{user.email}</div>
							</div>
							<button onClick={handleLogout} title="Logout" style={{ background: '#f87171', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 12px', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>Logout</button>
						</div>
						<div style={{ padding: 24, borderBottom: '1px solid #333', fontWeight: 700, fontSize: 22, letterSpacing: 1 }}>
							<span style={{ color: '#7f9cf5' }}>Extern</span> Flowstate
						</div>
								<div style={{ display: 'flex', flexDirection: 'row', borderBottom: '1px solid #333' }}>
									<button style={{ flex: 1, padding: 12, background: activeTab === 'chat' ? '#23272f' : 'transparent', color: '#fff', border: 'none', borderBottom: activeTab === 'chat' ? '2px solid #7f9cf5' : '2px solid transparent', fontWeight: 600 }} onClick={() => setActiveTab('chat')}>Chat</button>
								</div>
								<div style={{ flex: 1, overflowY: 'auto', padding: 0, display: 'flex', flexDirection: 'column' }}>
									   {/* PageBreakdownPanel removed */}
										<div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, padding: 16 }}>
											{/* Removed 'Extern Flowstate Chat' label as requested */}
											<div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
												<label style={{ fontWeight: 600, fontSize: 15 }}>
													<input
														type="radio"
														checked={askMode === 'generate'}
														onChange={() => setAskMode('generate')}
														style={{ marginRight: 4 }}
													/> Generate Website
												</label>
												<label style={{ fontWeight: 600, fontSize: 15 }}>
													<input
														type="radio"
														checked={askMode === 'ask'}
														onChange={() => setAskMode('ask')}
														style={{ marginRight: 4 }}
													/> Ask (Explain in words)
												</label>
											</div>
											{/* Credits UI */}
											<div style={{ marginBottom: 8, fontWeight: 600, fontSize: 15, color: creditsLeft > 0 ? '#22c55e' : '#f87171' }}>
												Credits left today: {creditsLeft} / {DAILY_CREDITS}
											</div>
											{creditError && (
												<div style={{ color: '#f87171', marginBottom: 8, fontWeight: 600 }}>{creditError}</div>
											)}
											<GitHubCopilotChat
												chatHistory={chatHistory}
												onSendMessage={async (message, imageData) => {
													setCreditError("");
													const today = new Date().toISOString().slice(0, 10);
													if (lastPromptDate !== today) {
														setCreditsLeft(DAILY_CREDITS - 1);
														setLastPromptDate(today);
														localStorage.setItem("promptDate", today);
														localStorage.setItem("promptCredits", (DAILY_CREDITS - 1).toString());
													} else {
														if (creditsLeft <= 0) {
															setCreditError("You have used all 5 free prompts for today. Please come back tomorrow or upgrade for more.");
															return;
														}
														setCreditsLeft(creditsLeft - 1);
														localStorage.setItem("promptCredits", (creditsLeft - 1).toString());
													}
													setIsGenerating(true);
													let imageInstruction = '';
													if (imageData && imageData.url) {
														imageInstruction = `\nPlease include this image in the generated website: ${imageData.url}`;
													}
													const fullPrompt = `${message}${imageInstruction}`;
													setChatHistory(prev => [
														...prev,
														{ id: Date.now().toString(), role: 'user', content: message, timestamp: new Date(), imageData }
													]);
													setGenerationStatus(askMode === 'ask' ? 'Explaining...' : 'Generating code...');
													let assistantMsgId = (Date.now() + 1).toString();
													setChatHistory(prev => [
														...prev,
														{ id: assistantMsgId, role: 'assistant', content: '', timestamp: new Date() }
													]);
													if (askMode === 'ask') {
														// Only explanation, no code
														await streamDeepseekResponse(
															fullPrompt,
															"You are an expert web developer AI assistant. Respond in plain English, explaining the concept or answer to the user's question. Do NOT generate or return code. Keep responses brief, clear, and focused.",
															(chunk) => {
																setChatHistory(prev => prev.map(msg =>
																	msg.id === assistantMsgId ? { ...msg, content: chunk } : msg
																));
															},
															chatHistory,
															"deepseek-reasoner"
														);
													} else {
														// Generate code and update preview
														await streamDeepseekResponse(
															fullPrompt,
															"You are an expert web developer AI. Generate a complete HTML file for the website page. Only return the HTML code, nothing else.",
															(chunk) => {
																let htmlMatch = chunk.match(/```html([\s\S]*?)```/i);
																let html = htmlMatch ? htmlMatch[1].trim() : chunk;
																html = html.replace(/^#.*$/gm, '').replace(/^[^<]*$/gm, '').trim();
																const styleTags = chunk.match(/<style[\s\S]*?<\/style>/gi);
																if (styleTags && styleTags.length) {
																	styleTags.forEach(tag => {
																		if (!html.includes(tag)) {
																			html = tag + html;
																		}
																	});
																}
																setPreviewHistory(prev => [...prev, previewHtml]);
																setPreviewHtml(html);
																setChatHistory(prev => prev.map(msg =>
																	msg.id === assistantMsgId ? { ...msg, content: chunk } : msg
																));
															},
															chatHistory,
															"deepseek-coder"
														);
													}
													setIsGenerating(false);
													setGenerationStatus('');
												}}
												isGenerating={isGenerating}
												generationStatus={generationStatus}
												abortController={abortController}
											/>
										</div>
								</div>
			</aside>
					   {/* Main content area with right sidebar for images */}
					   <main style={{ 
						   flex: 1, 
						   display: 'flex', 
						   flexDirection: 'column', 
						   minWidth: 0, 
						   minHeight: 0,
						   position: 'relative',
						   overflow: 'hidden'
					   }}>
						   {/* Live Preview Area - Full Size */}
						   <div style={{ 
							   flex: 1, 
							   display: 'flex', 
							   width: '100%', 
							   minHeight: 0, 
							   overflow: 'hidden', 
							   position: 'relative',
							   padding: '16px'
						   }}>
							   <div style={{ 
								   width: '100%',
								   height: '100%',
								   background: '#fff',
								   borderRadius: 8,
								   border: '1px solid #e5e7eb',
								   boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
								   display: 'flex',
								   flexDirection: 'column',
								   overflow: 'hidden'
							   }}>
									   {/* Compact Deployment Section */}
									   <CompactDeployment 
										   htmlContent={previewHtml}
										   onDeploymentComplete={handleDeploymentComplete}
										   deployedUrls={deployedUrls}
									   />
									   
								   {/* Live Preview Container */}
								   <div style={{
									   flex: 1,
									   display: 'flex',
									   position: 'relative',
									   padding: 0,
									   width: '100%',
									   height: '100%',
									   overflow: 'hidden'
								   }}>
								<iframe
								   ref={iframeRef}
								   title="Live Preview"
								   style={{
									   width: '100%',
									   height: '100%',
									   border: 'none',
									   background: '#fff',
									   display: 'block',
									   boxSizing: 'border-box',
									   flex: 1
								   }}
								   sandbox="allow-scripts allow-forms allow-same-origin"
								/>
							   </div>								   {/* Action buttons at bottom of container */}
								   <div style={{ 
									   display: 'flex', 
									   justifyContent: 'center', 
									   gap: 16, 
									   padding: '16px',
									   borderTop: '1px solid #e5e7eb',
									   background: '#f9fafb'
								   }}>
									   <button
										   onClick={() => {
											   if (previewHistory.length > 0) {
												   setPreviewHtml(previewHistory[previewHistory.length - 1]);
												   setPreviewHistory(prev => prev.slice(0, -1));
											   }
										   }}
										   style={{
											   background: '#f87171',
											   color: '#fff',
											   border: 'none',
											   borderRadius: 8,
											   padding: '8px 16px',
											   fontWeight: 600,
											   fontSize: 15,
											   boxShadow: '0 2px 8px #0002',
											   cursor: previewHistory.length > 0 ? 'pointer' : 'not-allowed',
											   opacity: previewHistory.length > 0 ? 1 : 0.5
										   }}
										   disabled={previewHistory.length === 0}
									   >
										   Undo
									   </button>
									   <button
										   onClick={() => {
											   const html = `<!DOCTYPE html><html><head><base target='_self'></head><body>${previewHtml}</body></html>`;
											   const blob = new Blob([html], { type: 'text/html' });
											   const url = URL.createObjectURL(blob);
											   window.open(url, '_blank');
										   }}
										   style={{
											   background: '#7f9cf5',
											   color: '#fff',
											   border: 'none',
											   borderRadius: 8,
											   padding: '8px 16px',
											   fontWeight: 600,
											   fontSize: 15,
											   boxShadow: '0 2px 8px #0002',
											   cursor: 'pointer'
										   }}
									   >
										   Full Preview
									   </button>
									   <button
										   onClick={() => {
											   const html = `<!DOCTYPE html><html><head><base target='_self'></head><body>${previewHtml}</body></html>`;
											   const blob = new Blob([html], { type: 'text/html' });
											   const url = URL.createObjectURL(blob);
											   const a = document.createElement('a');
											   a.href = url;
											   a.download = 'website.html';
											   document.body.appendChild(a);
											   a.click();
											   document.body.removeChild(a);
											   URL.revokeObjectURL(url);
										   }}
										   style={{
											   background: '#22c55e',
											   color: '#fff',
											   border: 'none',
											   borderRadius: 8,
											   padding: '8px 16px',
											   fontWeight: 600,
											   fontSize: 15,
											   boxShadow: '0 2px 8px #0002',
											   cursor: 'pointer'
										   }}
									   >
										   Save HTML
									   </button>
								   </div>
							   </div>
							   {/* Overlay right image panel */}
							   {showRightPane && (
								   <aside style={{ width: 340, background: '#f7f8fa', borderLeft: '1px solid #e5e7eb', padding: 20, display: 'flex', flexDirection: 'column', minHeight: 0, position: 'absolute', right: 0, top: 0, height: '100%', zIndex: 200, boxShadow: '0 0 16px #0001', transition: 'all 0.3s cubic-bezier(.4,2,.6,1)' }}>
									   <button
										   onClick={() => setShowRightPane(false)}
										   title="Hide image panel"
										   style={{
											   position: 'absolute',
											   top: 12,
											   right: 12,
											   background: 'rgba(255,255,255,0.8)',
											   border: 'none',
											   borderRadius: '50%',
											   width: 32,
											   height: 32,
											   boxShadow: '0 1px 4px #0001',
											   cursor: 'pointer',
											   display: 'flex',
											   alignItems: 'center',
											   justifyContent: 'center',
											   fontSize: 20,
											   color: '#7f9cf5',
											   zIndex: 10
										   }}
									   >
										   ×
									   </button>
									   <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 12 }}>Images</div>
									   <div style={{ color: '#7f9cf5', fontSize: 13, fontWeight: 500, marginBottom: 10, textAlign: 'center' }}>
										   To use an image in your website, <b>drag it into the Copilot chat</b> (left sidebar) and ask Copilot to include it.
									   </div>
									   {/* Upload section - professional style */}
									   <div style={{ marginBottom: 18 }}>
										   <span style={{ fontSize: 14, color: '#6b7280', fontWeight: 500, display: 'block', marginBottom: 8 }}>Upload Image</span>
										   <label htmlFor="image-upload" style={{
											   display: 'flex',
											   flexDirection: 'column',
											   alignItems: 'center',
											   justifyContent: 'center',
											   border: '2px dashed #cbd5e1',
											   borderRadius: 10,
											   padding: '24px 0',
											   background: '#f9fafb',
											   cursor: 'pointer',
											   transition: 'border-color 0.2s',
											   marginBottom: 0
										   }}>
											   <svg width="36" height="36" fill="none" viewBox="0 0 24 24" stroke="#7f9cf5" style={{ marginBottom: 8 }}>
												   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" />
											   </svg>
											   <span style={{ color: '#7f9cf5', fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Click or drag image to upload</span>
											   <span style={{ color: '#94a3b8', fontSize: 12 }}>PNG, JPG, GIF up to 10MB</span>
											   <input id="image-upload" type="file" accept="image/*" style={{ display: 'none' }} />
										   </label>
									   </div>
									   {/* Online images section with gallery */}
									   <div style={{ marginTop: 18 }}>
										   <span style={{ fontSize: 14, color: '#6b7280', fontWeight: 500 }}>Online Images</span>
										   <form
											   onSubmit={e => {
												   e.preventDefault();
												   if (searchTerm.trim()) fetchUnsplashImages(searchTerm);
											   }}
											   style={{ marginBottom: 14 }}
										   >
											   <input
												   type="text"
												   placeholder="Search Unsplash..."
												   value={searchTerm}
												   onChange={e => setSearchTerm(e.target.value)}
												   style={{ width: '100%', marginTop: 10, padding: 8, borderRadius: 6, border: '1px solid #d1d5db', fontSize: 14 }}
											   />
											   <button type="submit" style={{ display: 'none' }}>Search</button>
										   </form>
										   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, background: '#f3f4f6', borderRadius: 8, padding: 10, minHeight: 120, maxHeight: 320, overflowY: 'auto' }}>
											   {loadingImages ? (
												   <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#9ca3af' }}>Loading...</div>
											   ) : onlineImages.length > 0 ? (
												   onlineImages.map((url, i) => (
													   <div key={i} style={{ background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', cursor: 'grab', border: '1px solid #e5e7eb' }}
														   draggable
														   onDragStart={e => {
															   e.dataTransfer.setData('text/plain', url);
															   e.dataTransfer.setData('image-url', url);
														   }}
													   >
														   <img src={url} alt={`Online image ${i}`} style={{ width: '100%', height: 80, objectFit: 'cover', display: 'block' }} />
													   </div>
												   ))
											   ) : (
												   <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#9ca3af' }}>No images. Try searching!</div>
											   )}
										   </div>
										   <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 8, textAlign: 'center' }}>
											   Powered by Unsplash
										   </div>
									   </div>
								   </aside>
							   )}
							   {/* Show button to open right pane if hidden */}
							   {!showRightPane && (
								   <button
									   onClick={() => setShowRightPane(true)}
									   title="Show image panel"
									   style={{
										   position: 'absolute',
										   top: 32,
										   right: 0,
										   background: 'linear-gradient(90deg,#f7f8fa 60%,#fff 100%)',
										   border: '1px solid #e5e7eb',
										   borderRadius: '16px 0 0 16px',
										   width: 54,
										   height: 90,
										   boxShadow: '0 1px 8px #0001',
										   cursor: 'pointer',
										   display: 'flex',
										   flexDirection: 'column',
										   alignItems: 'center',
										   justifyContent: 'center',
										   fontSize: 22,
										   color: '#7f9cf5',
										   zIndex: 20,
										   transition: 'right 0.3s cubic-bezier(.4,2,.6,1)'
									   }}
								   >
									   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#7f9cf5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginBottom: 2}}>
										   <rect x="3" y="3" width="18" height="18" rx="4"/>
										   <circle cx="8.5" cy="8.5" r="1.5"/>
										   <path d="M21 15l-5-5L5 21"/>
									   </svg>
									   <span style={{fontSize:12, color:'#7f9cf5', fontWeight:600, letterSpacing:0.5}}>Images</span>
									   <span style={{fontSize:18, color:'#7f9cf5', marginTop:2}}>▶</span>
								   </button>
							   )}
						   </div>
					   </main>
		</div>
	);
};

export default App;
