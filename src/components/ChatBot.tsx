import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Send } from 'lucide-react'
import { track } from '@vercel/analytics'

interface Message {
  id: number
  text: string
  isBot: boolean
  timestamp: Date
}

interface QuickQuestion {
  id: number
  question: string
  answer: string
}

// Общ отговор за неизвестни въпроси
const fallbackAnswer = "Интересен въпрос! 🤔 За повече информация се обадете на +359 882 739 396 или ни пишете в Instagram (@rozis_luxury_dog_hotel). Ще ви помогнем с всичко!"

// Само информация, която я има и на сайта. При промяна на цена или условие сменете я и тук.
const quickQuestions: QuickQuestion[] = [
  {
    id: 1,
    question: "Как да направя резервация?",
    answer: "Обадете се на +359 882 739 396 или ни пишете в Instagram (@rozis_luxury_dog_hotel) с детайлите за вашия любимец и желаните дати. Препоръчваме резервация 3-5 дни предварително, а за празниците и лятото – колкото може по-рано! 📅"
  },
  {
    id: 2,
    question: "Колко струва нощувката?",
    answer: "Нощувката е 55€ и включва настаняване, хранене и грижа 24/7. Дневната ясла е 25€ на ден, а транспортът от София – 30€ в една посока. 💰"
  },
  {
    id: 3,
    question: "Какво включва нощувката?",
    answer: "Индивидуална стая, топли и уютни легла, подово отопление и климатизация, закуска и вечеря според режима на кучето, време навън в оградения двор и човешко присъствие и внимание 24/7. 🏠✨"
  },
  {
    id: 4,
    question: "Имате ли дневна ясла?",
    answer: "Да! Дневната ясла е 25€ на ден – целодневна грижа, игри и време навън и индивидуално внимание, без нощувка. Приемаме от 8:00 сутринта. 🌅"
  },
  {
    id: 5,
    question: "Правите ли транспорт от София?",
    answer: "Да! Транспортът е 30€ в една посока, само за София и София област. Часът се уговаря гъвкаво според вашия график. 🚗"
  },
  {
    id: 6,
    question: "Мога ли да донеса собствена храна?",
    answer: "Да, ако искате кученцето ви да остане на същата храна като у дома, можете да я донесете. 🍖"
  },
  {
    id: 7,
    question: "Как храните кучетата?",
    answer: "Следваме режима и указанията, които ни дава всеки стопанин. Храненето е включено в цената – персонализирано меню, диетични храни и съобразяване със специалните нужди на всяко куче. 🥣"
  },
  {
    id: 8,
    question: "Какви документи и ваксини са нужни?",
    answer: "Нужни са: поставена годишна ваксина против бяс, европейски паспорт или здравна книжка, вътрешно и външно обезпаразитяване през последните 20 дни и чип на името на собственика. Кажете ни и ако кучето има специални нужди. 💉"
  },
  {
    id: 9,
    question: "Какво трябва да донеса?",
    answer: "Паспорта на кучето и, ако има нужда, лекарствата му с указания как да ги даваме. По желание – и храната, с която е свикнало. 🎒"
  },
  {
    id: 10,
    question: "Приемате ли всички породи и размери?",
    answer: "Да! Приемаме кучета от всички породи и размери, без ограничение в теглото. 🐕"
  },
  {
    id: 11,
    question: "Къде спят кучетата?",
    answer: "Всяко куче има своя индивидуална стая с топло и уютно легло, подово отопление и климатизация. 🛏️"
  },
  {
    id: 12,
    question: "Колко време са кучетата навън?",
    answer: "Лятото и когато времето е топло и слънчево, прекарваме почти цял ден навън в оградения двор. Ако някой гост иска да влезе вътре, той е свободен да го направи. През зимата и при лошо време излизаме 3-4 пъти на ден. 🌳"
  },
  {
    id: 13,
    question: "Какви са часовете за приемане?",
    answer: "Приемаме и връщаме гостите всеки ден от 8:00 до 20:00. За кучетата се грижим денонощно. 🕗"
  },
  {
    id: 14,
    question: "Какво става, ако взема кучето по-късно?",
    answer: "При взимане след 12:00 в последния ден от престоя се доплащат 25€ за дневни грижи, като кученцето може да остане до вечерта. ⏰"
  },
  {
    id: 15,
    question: "Къде се намирате?",
    answer: "На ул. Германея 60, 2650 Сапарева баня, област Кюстендил. Можете да ни намерите в Google Maps или да се обадите на +359 882 739 396. 📍"
  },
  {
    id: 16,
    question: "Давате ли лекарства?",
    answer: "Да – донесете лекарствата на кучето и указания как и кога да ги даваме. 💊"
  },
  {
    id: 17,
    question: "Имате ли кучета за осиновяване?",
    answer: "Когато имаме кучета за осиновяване, ги публикуваме на страница „Осиновяване“ на сайта. За въпроси се обадете на +359 882 739 396. ❤️"
  }
]

// Ключови думи → отговор. По-конкретните са по-напред.
const keywordAnswers: [number, string[]][] = [
  [14, ['след 12', 'закъснея', 'закъснение', 'по-късно', 'взема', 'взимане', 'прибера']],
  [5, ['транспорт', 'такси', 'превоз', 'софия', 'вземете кучето']],
  [4, ['дневна', 'ясла', 'daycare', 'за деня']],
  [8, ['ваксин', 'паспорт', 'документ', 'обезпаразит', 'чип', 'изисква']],
  [16, ['лекарств', 'медикамент', 'хапчета']],
  [6, ['собствена храна', 'донеса храна', 'моята храна', 'наша храна']],
  [9, ['донеса', 'да нося', 'какво да взема']],
  [7, ['храна', 'хранене', 'храните', 'меню', 'диета', 'алерги']],
  [10, ['пород', 'размер', 'тегло', 'килограм', 'голямо куче', 'малко куче']],
  [12, ['навън', 'двор', 'разходк', 'игри', 'играят']],
  [11, ['спят', 'стая', 'стаи', 'легло', 'отоплени', 'климат']],
  [13, ['час', 'работно време', 'кога приемате', 'отворено', 'уикенд']],
  [15, ['адрес', 'къде се намира', 'къде сте', 'местоположение', 'карта']],
  [17, ['осинов']],
  [3, ['включва']],
  [2, ['цена', 'цени', 'струва', 'колко е', 'нощувка']],
  [1, ['резерв', 'запиша', 'запазя', 'свободни места', 'наличност']]
]

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Филтриране на въпросите според търсенето
  const filteredQuestions = quickQuestions.filter((question) =>
    question.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    question.answer.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const topQuestions = quickQuestions.filter((q) => [1, 2, 8].includes(q.id))
  const otherQuestions = quickQuestions.filter((q) => !topQuestions.some((t) => t.id === q.id))
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: 1,
        text: "Здравейте! 🐕 Аз съм виртуалният асистент на Rozi's Luxury Dog Hotel. Как мога да ви помогна днес?",
        isBot: true,
        timestamp: new Date()
      }
      setMessages([welcomeMessage])
    }
  }, [isOpen, messages.length])

  const handleSendMessage = () => {
    if (!inputText.trim()) return

    const userMessage: Message = {
      id: messages.length + 1,
      text: inputText,
      isBot: false,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setIsTyping(true)

    // Симулиране на отговор от бота
    setTimeout(() => {
      const botResponse = getBotResponse(inputText.toLowerCase())
      const botMessage: Message = {
        id: messages.length + 2,
        text: botResponse,
        isBot: true,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botMessage])
      setIsTyping(false)
    }, 1500)
  }

  const getBotResponse = (userInput: string): string => {
    if (userInput.includes('здравей') || userInput.includes('привет') || userInput.includes('добър ден')) {
      return "Здравейте! 🐾 Радвам се, че сте тук! Как мога да ви помогна с въпросите за нашия хотел за кучета?"
    }
    if (userInput.includes('благодаря') || userInput.includes('мерси') || userInput.includes('благодар')) {
      return "Моля! 😊 Ако имате други въпроси, не се колебайте да питате!"
    }

    const match = keywordAnswers.find(([, keywords]) => keywords.some((keyword) => userInput.includes(keyword)))
    const question = match && quickQuestions.find((item) => item.id === match[0])
    return question?.answer ?? fallbackAnswer
  }

  const handleQuickQuestion = (question: QuickQuestion) => {
    const userMessage: Message = {
      id: messages.length + 1,
      text: question.question,
      isBot: false,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsTyping(true)

    setTimeout(() => {
      const botMessage: Message = {
        id: messages.length + 2,
        text: question.answer,
        isBot: true,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botMessage])
      setIsTyping(false)
    }, 1000)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <>
      {/* Chat Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          if (!isOpen) track('Chatbot Open', { page: window.location.pathname })
          setIsOpen(true)
        }}
        aria-label="Отвори чат асистента"
        aria-expanded={isOpen}
        className="fixed bottom-6 right-6 w-16 h-16 sm:w-16 sm:h-16 bg-gradient-to-br from-soft-pink to-luxury-purple rounded-full shadow-2xl flex items-center justify-center z-40 hover:shadow-3xl transition-all duration-300 chatbot-button"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="text-3xl"
          aria-hidden="true"
        >
          🐕
        </motion.div>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center"
          >
            <span className="text-white text-xs font-bold">!</span>
          </motion.div>
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-24 right-6 w-80 sm:w-96 h-96 sm:h-[500px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden chatbot-window"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-soft-pink to-luxury-purple p-4 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">🐕</div>
                <div>
                  <h3 className="font-bold text-lg">Rozi's Assistant</h3>
                  <p className="text-sm opacity-90">Онлайн</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Затвори чата"
                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.isBot
                        ? 'bg-gray-100 text-gray-800'
                        : 'bg-gradient-to-r from-soft-pink to-luxury-purple text-white'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString('bg-BG', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-100 p-3 rounded-2xl">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Quick Questions */}
              {messages.length <= 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="space-y-2"
                >
                  <p className="text-xs text-gray-500 text-center mb-2">Често задавани въпроси:</p>
                  
                  {/* Поле за търсене */}
                  <div className="mb-3 relative">
                    <label htmlFor="chatbot-search" className="sr-only">Търсене на въпрос</label>
                    <input
                      id="chatbot-search"
                      type="text"
                      placeholder="Търсете въпрос..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-3 py-2 pr-8 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-soft-pink focus:border-transparent"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Изчисти търсенето"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800"
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Първи ред - най-важните въпроси (винаги видими) */}
                  <div className="space-y-2 mb-3">
                    <p className="text-xs text-gray-600 font-medium">Популярни въпроси:</p>
                    {topQuestions.map((question) => (
                      <button
                        key={question.id}
                        onClick={() => handleQuickQuestion(question)}
                        className="w-full text-left p-2 bg-gradient-to-r from-soft-pink/20 to-luxury-purple/20 hover:from-soft-pink/30 hover:to-luxury-purple/30 rounded-lg text-sm text-gray-700 transition-all duration-200 border border-soft-pink/30"
                      >
                        {question.question}
                      </button>
                    ))}
                  </div>

                  {/* Филтриран списък с всички въпроси */}
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    <p className="text-xs text-gray-600 font-medium">
                      {searchQuery ? `Резултати за "${searchQuery}":` : "Всички въпроси:"}
                    </p>
                    {(searchQuery ? filteredQuestions : otherQuestions).map((question) => (
                      <button
                        key={question.id}
                        onClick={() => handleQuickQuestion(question)}
                        className="w-full text-left p-1.5 bg-gray-50 hover:bg-gray-100 rounded text-xs text-gray-600 transition-colors"
                      >
                        {question.question}
                      </button>
                    ))}
                    {searchQuery && filteredQuestions.length === 0 && (
                      <p className="text-xs text-gray-600 text-center py-2">
                        Няма намерени въпроси за "{searchQuery}"
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex space-x-2">
                <label htmlFor="chatbot-input" className="sr-only">Напишете въпрос</label>
                <input
                  id="chatbot-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Напишете въпрос..."
                  className="flex-1 p-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-soft-pink focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={!inputText.trim()}
                  aria-label="Изпрати съобщение"
                  className="w-10 h-10 bg-gradient-to-r from-soft-pink to-luxury-purple rounded-lg flex items-center justify-center text-white hover:opacity-80 disabled:opacity-50 transition-opacity"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default ChatBot
