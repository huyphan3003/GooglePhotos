import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { Search, X } from 'lucide-react';

import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { cn } from '@/lib/utils';

interface SearchSuggestion {
    id: number | string;
    text: string;
    subtext?: string;
    type: 'photo' | 'album' | 'friend';
    thumbnail?: string | null;
    avatar?: string | null;
    uuid?: string;
    onClick?: (suggestion: SearchSuggestion) => void;
}

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit: (value: string) => void;
    onClear?: () => void;
    onSuggestionClick?: (suggestion: SearchSuggestion) => void;
    placeholder?: string;
    suggestionsUrl: string;
    searchRoute: string;
    searchParams?: Record<string, unknown>;
    className?: string;
}

export function SearchInput({
    value,
    onChange,
    onSubmit,
    onClear,
    onSuggestionClick,
    placeholder = 'Tìm kiếm...',
    suggestionsUrl,
    searchRoute,
    searchParams = {},
    className,
}: SearchInputProps) {
    const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const suggestionsRef = useRef<HTMLDivElement>(null);
    const debounceRef = useRef<NodeJS.Timeout>();

    const fetchSuggestions = useCallback(
        async (query: string) => {
            if (!query || query.length < 2) {
                setSuggestions([]);
                setShowSuggestions(false);
                return;
            }

            if (typeof window.axios === 'undefined') {
                return;
            }
            
            setIsLoading(true);
            try {
                const response = await window.axios.get(suggestionsUrl, {
                    params: { q: query },
                });

                if (Array.isArray(response.data)) {
                    setSuggestions(response.data);
                    // Hiển thị suggestions dropdown nếu có data
                    setShowSuggestions(response.data.length > 0);
                } else {
                    setSuggestions([]);
                    setShowSuggestions(false);
                }
            } catch (error: any) {
                console.error('Error fetching suggestions:', error);
                setSuggestions([]);
                setShowSuggestions(false);
            } finally {
                setIsLoading(false);
            }
        },
        [suggestionsUrl],
    );

    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        if (value.length >= 2) {
            debounceRef.current = setTimeout(() => {
                fetchSuggestions(value);
            }, 300);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [value, fetchSuggestions]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        onChange(newValue);
        setSelectedIndex(-1);
        // Không set showSuggestions ở đây, để fetchSuggestions tự quyết định
        if (newValue.length < 2) {
            setShowSuggestions(false);
            setSuggestions([]);
        }
    };

    const handleInputFocus = () => {
        if (suggestions.length > 0 && value.length >= 2) {
            setShowSuggestions(true);
        }
    };

    const handleInputBlur = (e: React.FocusEvent) => {
        // Delay để cho phép click vào suggestion
        setTimeout(() => {
            if (!suggestionsRef.current?.contains(document.activeElement)) {
                setShowSuggestions(false);
            }
        }, 200);
    };

    const handleSuggestionClick = (suggestion: SearchSuggestion) => {
        setShowSuggestions(false);
        
        // Nếu có custom handler, dùng nó
        if (onSuggestionClick) {
            onSuggestionClick(suggestion);
            return;
        }
        
        // Mặc định: search với text của suggestion
        onChange(suggestion.text);
        onSubmit(suggestion.text);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                handleSuggestionClick(suggestions[selectedIndex]);
            } else {
                onSubmit(value);
            }
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
            inputRef.current?.blur();
        }
    };

    const handleClear = () => {
        onChange('');
        setSuggestions([]);
        setShowSuggestions(false);
        onClear?.();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setShowSuggestions(false);
        onSubmit(value);
    };

    return (
        <form onSubmit={handleSubmit} className={cn('relative w-full', className)}>
            <div className="relative z-50">
                <Input
                    ref={inputRef}
                    value={value}
                    onChange={handleInputChange}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="w-full rounded-full bg-muted pl-10 pr-9"
                />
                <button
                    type="submit"
                    className="absolute inset-y-0 left-3 flex items-center text-muted-foreground"
                >
                    <Search className="h-4 w-4" />
                    <span className="sr-only">Tìm kiếm</span>
                </button>
                {value && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1 h-7 w-7 p-0"
                        onClick={handleClear}
                    >
                        <X className="h-3 w-3" />
                    </Button>
                )}

                {showSuggestions && suggestions.length > 0 && (
                    <div
                        ref={suggestionsRef}
                        className="absolute left-0 right-0 top-full z-[9999] mt-1 rounded-lg border border-border bg-background shadow-xl"
                        style={{ position: 'absolute', zIndex: 9999 }}
                    >
                    <div className="max-h-64 overflow-y-auto p-1">
                        {suggestions.map((suggestion, index) => (
                            <button
                                key={`${suggestion.type}-${suggestion.id}`}
                                type="button"
                                onClick={() => handleSuggestionClick(suggestion)}
                                className={cn(
                                    'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors',
                                    index === selectedIndex
                                        ? 'bg-primary/10 text-primary'
                                        : 'hover:bg-muted',
                                )}
                            >
                                {suggestion.thumbnail && (
                                    <img
                                        src={suggestion.thumbnail}
                                        alt=""
                                        className="h-8 w-8 rounded object-cover"
                                    />
                                )}
                                {suggestion.avatar && (
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/10 via-primary/5 to-primary/30 text-xs font-semibold text-primary">
                                        {suggestion.avatar ? (
                                            <img
                                                src={suggestion.avatar}
                                                alt=""
                                                className="h-full w-full rounded-full object-cover"
                                            />
                                        ) : (
                                            suggestion.text
                                                .split(' ')
                                                .map((part) => part[0])
                                                .join('')
                                                .slice(0, 2)
                                                .toUpperCase()
                                        )}
                                    </div>
                                )}
                                {!suggestion.thumbnail && !suggestion.avatar && (
                                    <div className="flex h-8 w-8 items-center justify-center rounded bg-muted">
                                        {suggestion.type === 'photo' && '📷'}
                                        {suggestion.type === 'album' && '📁'}
                                        {suggestion.type === 'friend' && '👤'}
                                    </div>
                                )}
                                <div className="flex-1">
                                    <div className="font-medium">{suggestion.text}</div>
                                    {suggestion.subtext && (
                                        <div className="text-xs text-muted-foreground">
                                            {suggestion.subtext}
                                        </div>
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>
                    </div>
                )}

                {isLoading && value.length >= 2 && (
                    <div className="absolute left-0 right-0 top-full z-50 mt-1 rounded-lg border border-border bg-background p-3 text-center text-sm text-muted-foreground shadow-lg">
                        Đang tìm kiếm...
                    </div>
                )}
            </div>
        </form>
    );
}

