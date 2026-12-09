import { useLocation, useNavigate } from "@tanstack/react-router";
import {
	BillingDetailsForm,
	InvoiceHistory,
	PlansSection,
	TransactionHistory,
	UsageCreditsCard,
	useAccountStore,
	isPaygPlan,
	useIsWalletAccount,
	useSubscription,
} from "@libertai/auth";

// Shared by the /billing and /plans routes. Signed-out visitors can browse plans;
// any billing action bounces to login and returns here.
export function BillingPlans() {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const isAuthenticated = useAccountStore((state) => state.isAuthenticated);
	const isWalletAccount = useIsWalletAccount();
	const { data: subscription } = useSubscription();
	const isPayg = isPaygPlan(subscription?.tier);

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="flex flex-col space-y-10 max-w-5xl mx-auto">
				<div>
					<h1 className="text-3xl font-bold">Billing</h1>
					<p className="text-muted-foreground mt-1">
						{isPayg
							? "Manage your credits and review your transactions"
							: "Manage your plan, buy credits, and review your transactions"}
					</p>
				</div>

				<PlansSection
					onRequireAuth={() => navigate({ to: "/login", search: { redirect: pathname } })}
					onTopUp={() => navigate({ to: "/top-up" })}
				/>

				{/* Balance + transactions only make sense for a signed-in user; plans stay visible to all. */}
				{isAuthenticated && (
					<>
						<UsageCreditsCard
							balance={subscription?.prepaid_balance ?? 0}
							description={
								isPayg
									? "All usage is billed from your credits."
									: "Used once your plan allowance runs out. Top up after you hit a limit."
							}
							onBuyCredits={() => navigate({ to: "/top-up" })}
						/>
						<TransactionHistory />
						{/* Invoices are issued for card payments only — wallet accounts never have any. */}
						{!isWalletAccount && (
							<>
								<InvoiceHistory />
								<BillingDetailsForm />
							</>
						)}
					</>
				)}
			</div>
		</div>
	);
}
