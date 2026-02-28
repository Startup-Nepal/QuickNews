import React from 'react'
import { Facebook, Instagram, MessageCircle } from 'lucide-react'

export const SocialLinks: React.FC = () => {
  const socials = [
    {
      name: 'Facebook',
      icon: <Facebook className="w-5 h-5" />,
      href: 'https://facebook.com/quicknews',
      color: 'hover:text-blue-500',
    },
    {
      name: 'Instagram',
      icon: <Instagram className="w-5 h-5" />,
      href: 'https://instagram.com/quicknews',
      color: 'hover:text-pink-500',
    },
    {
      name: 'WhatsApp',
      icon: <MessageCircle className="w-5 h-5" />,
      href: 'https://wa.me/quicknews',
      color: 'hover:text-green-500',
    },
  ]

  return (
    <div className="flex space-x-4 justify-center md:justify-start">
      {socials.map(social => (
        <a
          key={social.name}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.name}
          className={`text-gray-400 transition-all duration-300 transform hover:scale-110 ${social.color}`}
        >
          {social.icon}
        </a>
      ))}
    </div>
  )
}
