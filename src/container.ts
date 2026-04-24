import "reflect-metadata"

type Constructor<T = any> = new (...args: any[]) => T
type AbstractConstructor<T = any> = abstract new (...args: any[]) => T
type Token<T = any> = Constructor<T> | AbstractConstructor<T>

const respositories = new Map<Token, Constructor>()
const services = new Map<Token, Constructor>()
const singletons = new Map<Token, any>()

export function Repository<T>(token?: Token<T>) {
    return function (target: Constructor<T>) {
        respositories.set(token ?? target, target)
    }
}

export function Service<T>(token?: Token<T>) {
    return function (target: Constructor<T>) {
        services.set(token ?? target, target)
    }
}

function getProvider<T>(token: Token<T>): Constructor<T> {
    const provider = services.get(token) ?? respositories.get(token)

    if (!provider) throw new Error(`No provider register for '${token.name}'`)

    return provider
}

export function resolve<T>(token: Token<T>): T {
    if (singletons.has(token)) return singletons.get(token)

    const target = getProvider(token)
    const paramTypes: Token[] = Reflect.getMetadata("design:paramtypes", target) ?? []
    const dependencies = paramTypes.map((dependency) => resolve(dependency))
    const instance = new target(...dependencies)

    singletons.set(token, instance)
    return instance
}